import os
import json
import base64
import io
import ccxt.async_support as ccxt
import pandas as pd
import google.generativeai as genai
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from PIL import Image

# ======================================================================
# >> CLOUD CONFIGURATION <<
# ======================================================================
# 1. Get Key from Cloud Environment or fallback to hardcoded string
API_KEY = os.getenv("GEMINI_API_KEY", "PASTE_YOUR_API_KEY_HERE_IF_LOCAL")
MODEL_NAME = "gemini-1.5-pro"
# ======================================================================

app = FastAPI(title="AuraTrader AI - Cloud Engine")

# --- CORS: ALLOW ALL DEVICES ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allows Mobile, PC, Tablet, Vercel
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure AI
if not API_KEY or "PASTE_YOUR" in API_KEY:
    print("WARNING: API KEY NOT FOUND. Please set GEMINI_API_KEY in Render Environment.")
else:
    genai.configure(api_key=API_KEY)

model = genai.GenerativeModel(MODEL_NAME)

class AnalyzeRequest(BaseModel):
    image: str
    symbol: str = "UNKNOWN"

# --- HEALTH CHECK (For waking up Free Tier) ---
@app.get("/")
@app.get("/api/health")
def health_check():
    return {"status": "online", "message": "AuraTrader Neural Net is Active"}

# --- INSTITUTIONAL DATA ENGINE ---
async def fetch_tf_data(exchange, symbol, tf):
    try:
        # Cloud servers (US/EU) can usually access Binance even if local PC cannot
        ohlcv = await exchange.fetch_ohlcv(symbol, tf, limit=50)
        df = pd.DataFrame(ohlcv, columns=['time', 'open', 'high', 'low', 'close', 'volume'])
        
        # SMC Math Indicators
        df['ema_200'] = df['close'].ewm(span=200, adjust=False).mean()
        
        # Volume Analysis
        avg_vol = df['volume'].mean()
        cur_vol = df['volume'].iloc[-1]
        vol_status = "HIGH_VOLUME" if cur_vol > (avg_vol * 1.5) else "NORMAL_VOLUME"
        
        latest = df.iloc[-1]
        trend = "UPTREND" if latest['close'] > latest['ema_200'] else "DOWNTREND"
        
        return {
            "tf": tf,
            "price": latest['close'],
            "trend": trend,
            "volume_status": vol_status
        }
    except Exception as e:
        print(f"Data Fetch Error ({tf}): {e}")
        return None

async def get_market_context(symbol):
    exchange = ccxt.binance()
    try:
        if symbol == "UNKNOWN": return None
        pair = symbol if '/' in symbol else f"{symbol}/USDT"
        data_1h = await fetch_tf_data(exchange, pair, "1h")
        data_4h = await fetch_tf_data(exchange, pair, "4h")
        return {"1H": data_1h, "4H": data_4h}
    except: return None
    finally: await exchange.close()

@app.post("/api/analyze")
async def analyze_chart(req: AnalyzeRequest):
    context_data = await get_market_context(req.symbol)
    
    prompt = f"""
    ROLE: Institutional Senior Analyst (AuraTrader AI).
    STRATEGY: Smart Money Concepts (SMC), Liquidity Traps, and Displacement.
    
    DATA CONTEXT: {context_data}
    
    ANALYSIS CHECKLIST:
    1. MARKET STRUCTURE: Identify Break of Structure (BOS) or Change of Character (CHoCH).
    2. LIQUIDITY: Look for "Liquidity Sweeps" (Wicks taking out highs/lows).
    3. GAP ANALYSIS: Identify Fair Value Gaps (FVG) or Order Blocks.
    4. ACCURACY FILTER: If confluence is low, signal 'NEUTRAL_WAIT'.
    
    OUTPUT JSON ONLY:
    {{
        "detected_pair": "STRING",
        "sentiment": "STRONG_BUY" | "BUY" | "NEUTRAL_WAIT" | "SELL" | "STRONG_SELL",
        "confidence": "0-100%",
        "market_condition": {{
            "trend": "UPTREND | DOWNTREND | RANGING",
            "volume_analysis": "Volume behavior analysis",
            "structure": "BOS | CHoCH | RANGING"
        }},
        "patterns": {{
            "chart_patterns": ["Pattern 1", "Pattern 2"],
            "key_levels": {{
                "support": ["Price"],
                "resistance": ["Price"]
            }}
        }},
        "strategy": {{
            "entry_zone": "Price Range (Order Block)",
            "stop_loss": "Invalidation Price",
            "targets": ["TP1 (Safe)", "TP2 (1:2 RR)", "TP3 (Moonshot)"],
            "reasoning": "Institutional reasoning for the trade"
        }}
    }}
    """

    try:
        img_data = base64.b64decode(req.image.split("base64,")[1] if "base64," in req.image else req.image)
        img = Image.open(io.BytesIO(img_data))
        response = model.generate_content([prompt, img])
        clean = response.text.replace("```json", "").replace("```", "").strip()
        return json.loads(clean)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    # This is critical for Render! It must use the PORT environment variable.
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)