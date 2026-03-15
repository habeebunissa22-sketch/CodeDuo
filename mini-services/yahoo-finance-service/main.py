"""
Yahoo Finance Service - Mini service for fetching real-time market data
Using yfinance library for Indian/NSE stock data
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import yfinance as yf
from datetime import datetime, timedelta

app = FastAPI(title="Yahoo Finance Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class QuoteResponse(BaseModel):
    symbol: str
    name: str
    price: float
    change: float
    changePercent: float
    dayHigh: Optional[float] = None
    dayLow: Optional[float] = None
    fiftyTwoWeekHigh: Optional[float] = None
    fiftyTwoWeekLow: Optional[float] = None
    marketCap: Optional[float] = None
    peRatio: Optional[float] = None
    volume: Optional[int] = None
    currency: str = "INR"

class HistoryPoint(BaseModel):
    date: str
    open: float
    high: float
    low: float
    close: float
    volume: int

class HistoryResponse(BaseModel):
    symbol: str
    data: List[HistoryPoint]

class IndexData(BaseModel):
    name: str
    symbol: str
    price: float
    change: float
    changePercent: float

@app.get("/health")
async def health():
    return {"status": "healthy", "service": "yahoo-finance", "timestamp": datetime.now().isoformat()}

@app.get("/quote/{symbol}", response_model=QuoteResponse)
async def get_quote(symbol: str):
    """Get real-time quote for a stock symbol"""
    try:
        # Ensure .NS suffix for Indian stocks if not provided
        if not symbol.endswith(('.NS', '.BO')):
            symbol = f"{symbol}.NS"
        
        ticker = yf.Ticker(symbol)
        info = ticker.info
        
        if not info:
            raise HTTPException(status_code=404, detail=f"Symbol {symbol} not found")
        
        current_price = info.get('currentPrice') or info.get('regularMarketPrice', 0)
        previous_close = info.get('previousClose', current_price)
        change = current_price - previous_close if previous_close else 0
        change_percent = (change / previous_close * 100) if previous_close else 0
        
        return QuoteResponse(
            symbol=symbol,
            name=info.get('longName') or info.get('shortName', symbol),
            price=round(current_price, 2),
            change=round(change, 2),
            changePercent=round(change_percent, 2),
            dayHigh=info.get('dayHigh'),
            dayLow=info.get('dayLow'),
            fiftyTwoWeekHigh=info.get('fiftyTwoWeekHigh'),
            fiftyTwoWeekLow=info.get('fiftyTwoWeekLow'),
            marketCap=info.get('marketCap'),
            peRatio=info.get('trailingPE'),
            volume=info.get('volume'),
            currency=info.get('currency', 'INR')
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/history/{symbol}", response_model=HistoryResponse)
async def get_history(symbol: str, period: str = "1mo"):
    """Get historical data for a stock symbol"""
    try:
        if not symbol.endswith(('.NS', '.BO')):
            symbol = f"{symbol}.NS"
        
        ticker = yf.Ticker(symbol)
        hist = ticker.history(period=period)
        
        data = []
        for index, row in hist.iterrows():
            data.append(HistoryPoint(
                date=index.strftime('%Y-%m-%d'),
                open=round(row['Open'], 2),
                high=round(row['High'], 2),
                low=round(row['Low'], 2),
                close=round(row['Close'], 2),
                volume=int(row['Volume'])
            ))
        
        return HistoryResponse(symbol=symbol, data=data)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/indices")
async def get_indian_indices():
    """Get major Indian market indices"""
    indices = [
        ("NIFTY 50", "^NSEI"),
        ("SENSEX", "^BSESN"),
        ("NIFTY BANK", "^NSEBANK"),
        ("NIFTY IT", "^CNXIT"),
    ]
    
    results = []
    for name, symbol in indices:
        try:
            ticker = yf.Ticker(symbol)
            info = ticker.info
            
            current_price = info.get('currentPrice') or info.get('regularMarketPrice', 0)
            previous_close = info.get('previousClose', current_price)
            change = current_price - previous_close if previous_close else 0
            change_percent = (change / previous_close * 100) if previous_close else 0
            
            results.append(IndexData(
                name=name,
                symbol=symbol,
                price=round(current_price, 2),
                change=round(change, 2),
                changePercent=round(change_percent, 2)
            ))
        except Exception:
            results.append(IndexData(
                name=name,
                symbol=symbol,
                price=0,
                change=0,
                changePercent=0
            ))
    
    return {"indices": results}

@app.get("/search/{query}")
async def search_stocks(query: str):
    """Search for stocks by name or symbol"""
    try:
        # Common Indian stocks for quick lookup
        indian_stocks = {
            'reliance': 'RELIANCE.NS',
            'tcs': 'TCS.NS',
            'infosys': 'INFY.NS',
            'hdfc': 'HDFCBANK.NS',
            'icici': 'ICICIBANK.NS',
            'sbi': 'SBIN.NS',
            'wipro': 'WIPRO.NS',
            'tata': 'TATASTEEL.NS',
            'bharti': 'BHARTIARTL.NS',
            'itc': 'ITC.NS',
            'kotak': 'KOTAKBANK.NS',
            'larsen': 'LT.NS',
            'maruti': 'MARUTI.NS',
            'axis': 'AXISBANK.NS',
            'bajaj': 'BAJFINANCE.NS',
            'asian': 'ASIANPAINT.NS',
            'hul': 'HINDUNILVR.NS',
            'sun': 'SUNPHARMA.NS',
            'ntpc': 'NTPC.NS',
            'powergrid': 'POWERGRID.NS',
        }
        
        query_lower = query.lower()
        results = []
        
        for name, symbol in indian_stocks.items():
            if query_lower in name or query_lower in symbol.lower():
                results.append({"name": name.upper(), "symbol": symbol})
        
        return {"results": results[:10]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=3031)
