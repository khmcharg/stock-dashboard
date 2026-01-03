class StocksController < ApplicationController
  def index
    # Fetching data BG9DWB0V70I5PU6L api key alpha vantage
    @stocks = ActiveRecord::Base.connection.execute(
      "SELECT \"Date\", \"Ticker\", 
      ROUND(\"Open\"::numeric, 2) as \"Open\", 
      ROUND(\"High\"::numeric, 2) as \"High\", 
      ROUND(\"Low\"::numeric, 2) as \"Low\", 
      ROUND(\"Close\"::numeric, 2) as \"Close\" 
      FROM stock_history WHERE \"Ticker\" = '#{params[:ticker]}' ORDER BY \"Date\" ASC"
    ).to_a # Convert to array for easier processing

    patterns = []
    
    @stocks.each_with_index do |current, i|
      # Skip if we don't have enough previous or future bars for the patterns
      next if i < 3 

      # Assign helpers for readability
      c1, c2, c3, c4 = @stocks[i-3], @stocks[i-2], @stocks[i-1], @stocks[i]

      case params[:pattern]
      when "Three White Soldiers"
        # 3 consecutive green candles with higher closes
        if c1['Close'] > c1['Open'] && c2['Close'] > c2['Open'] && c3['Close'] > c3['Open'] &&
           c3['Close'] > c2['Close'] && c2['Close'] > c1['Close']
          patterns << { x: c1['Date'], x2: c3['Date'] }
        end

      when "Three Black Crows"
        # 3 consecutive red candles with lower closes
        if c1['Close'] < c1['Open'] && c2['Close'] < c2['Open'] && c3['Close'] < c3['Open'] &&
           c3['Close'] < c2['Close'] && c2['Close'] < c1['Close']
          patterns << { x: c1['Date'], x2: c3['Date'] }
        end

      when "Identical Three Crows"
        # Like Black Crows, but each opens at or near the previous close
        if c1['Close'] < c1['Open'] && c2['Close'] < c2['Open'] && c3['Close'] < c3['Open'] &&
           c2['Open'] <= c1['Close'] && c3['Open'] <= c2['Close']
          patterns << { x: c1['Date'], x2: c3['Date'] }
        end

      when "Three Line Strike"
        # 3 strong bullish candles followed by 1 large bearish candle that strikes back to c1 open
        if c1['Close'] > c1['Open'] && c2['Close'] > c2['Open'] && c3['Close'] > c3['Open'] &&
           c4['Close'] < c4['Open'] && c4['Close'] < c1['Open']
          patterns << { x: c1['Date'], x2: c4['Date'] }
        end

      when "Morning Star"
        # Large Red, Small Middle (Gap), Large Green
        if c1['Close'] < c1['Open'] && # Bullish start
           (c2['High'] - c2['Low']).abs < (c1['Open'] - c1['Close']).abs * 0.5 && # Small body
           c3['Close'] > c3['Open'] && c3['Close'] > ((c1['Open'] + c1['Close']) / 2) # Strong recovery
          patterns << { x: c1['Date'], x2: c3['Date'] }
        end

      when "Evening Star"
        # Large Green, Small Middle (Gap), Large Red
        if c1['Close'] > c1['Open'] && 
           (c2['High'] - c2['Low']).abs < (c1['Close'] - c1['Open']).abs * 0.5 && # Small body
           c3['Close'] < c3['Open'] && c3['Close'] < ((c1['Open'] + c1['Close']) / 2) # Strong drop
          patterns << { x: c1['Date'], x2: c3['Date'] }
        end
      end
    end

    render json: { data: @stocks, patterns: patterns }
  end

  # Add this inside your StocksController
  def news
    @news = ActiveRecord::Base.connection.execute(
      "SELECT \"Date\", \"Title\", \"URL\", \"Sentiment_Label\", \"Sentiment_Score\" 
      FROM stock_news 
      WHERE \"Ticker\" = '#{params[:ticker]}' 
      ORDER BY \"Date\" DESC 
      LIMIT 10000"
    ).to_a

    render json: @news
  end
end