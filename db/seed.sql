INSERT INTO categories (name) VALUES
('Store of Value'),
('Layer 1'),
('Payments'),
('Meme'),
('Exchange Token'),
('Oracle'),
('Layer 2'),
('DeFi'),
('Layer 0');

INSERT INTO coins
(name, symbol, category_id, price, purchase_price, quantity, is_active)
VALUES
('Bitcoin', 'BTC', 1, 95000, 85000, 0.05, TRUE),
('Ethereum', 'ETH', 2, 3200, 2800, 0.75, TRUE),
('Solana', 'SOL', 2, 200, 180, 6, TRUE),
('XRP', 'XRP', 3, 2.1, 1.8, 250, TRUE),
('Cardano', 'ADA', 2, 0.8, 0.95, 400, TRUE),
('Dogecoin', 'DOGE', 4, 0.25, 0.3, 1000, FALSE),
('BNB', 'BNB', 5, 650, 600, 1.5, TRUE),
('Avalanche', 'AVAX', 2, 36, 40, 12, TRUE),
('Chainlink', 'LINK', 6, 22, 18, 10, TRUE),
('Algorand', 'ALGO', 2, 0.35, 0.4, 1500, TRUE),
('Litecoin', 'LTC', 3, 105, 90, 4, TRUE),
('Toncoin', 'TON', 2, 5.2, 4.8, 80, TRUE),
('TRON', 'TRX', 2, 0.28, 0.22, 2000, TRUE),
('Shiba Inu', 'SHIB', 4, 0.000025, 0.00002, 20000000, FALSE),
('Polygon', 'POL', 7, 0.55, 0.6, 700, TRUE),
('Uniswap', 'UNI', 8, 12, 9.5, 30, TRUE),
('Stellar', 'XLM', 3, 0.4, 0.35, 1200, TRUE),
('Cosmos', 'ATOM', 9, 8, 9, 45, TRUE),
('NEAR Protocol', 'NEAR', 2, 5.5, 4.9, 60, TRUE),
('Aave', 'AAVE', 8, 310, 260, 2.5, TRUE);