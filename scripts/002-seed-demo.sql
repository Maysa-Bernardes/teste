-- Insert demo user (password: demo123)
INSERT INTO users (name, email, password_hash)
VALUES ('Usuario Demo', 'demo@guardiao.com', '$2a$12$LJ3m4ys3GQFKWB0.YN6xku4W7j4LdQ0F7/xQhK0dJr4vT8NSMW2Oe')
ON CONFLICT (email) DO NOTHING;

-- Insert demo vehicles
INSERT INTO vehicles (user_id, nickname, plate, brand, model, color, year, vehicle_type, hardware_id, alarm_status, is_online)
VALUES 
  ((SELECT id FROM users WHERE email = 'demo@guardiao.com'), 'Corsa', 'ABC-1234', 'Chevrolet', 'Corsa', 'Prata', 2015, 'car', 'AA:BB:CC:DD:EE:01', 'disarmed', true),
  ((SELECT id FROM users WHERE email = 'demo@guardiao.com'), 'Civic', 'XYZ-9999', 'Honda', 'Civic', 'Preto', 2020, 'car', 'AA:BB:CC:DD:EE:02', 'armed', true),
  ((SELECT id FROM users WHERE email = 'demo@guardiao.com'), 'Bros', 'DEF-5678', 'Honda', 'Bros 160', 'Vermelho', 2023, 'motorcycle', 'AA:BB:CC:DD:EE:03', 'disarmed', false)
ON CONFLICT (hardware_id) DO NOTHING;

-- Insert telemetry data for vehicles
INSERT INTO telemetry (vehicle_id, latitude, longitude, speed, ignition, recorded_at)
VALUES
  ((SELECT id FROM vehicles WHERE hardware_id = 'AA:BB:CC:DD:EE:01'), -15.7942, -47.8822, 42.5, true, NOW() - INTERVAL '2 minutes'),
  ((SELECT id FROM vehicles WHERE hardware_id = 'AA:BB:CC:DD:EE:02'), -23.5505, -46.6333, 0, false, NOW() - INTERVAL '30 minutes'),
  ((SELECT id FROM vehicles WHERE hardware_id = 'AA:BB:CC:DD:EE:03'), -22.9068, -43.1729, 0, false, NOW() - INTERVAL '3 hours');

-- Insert demo alerts
INSERT INTO alerts (vehicle_id, alert_type, message, latitude, longitude, is_read, created_at)
VALUES
  ((SELECT id FROM vehicles WHERE hardware_id = 'AA:BB:CC:DD:EE:01'), 'vibration', 'Vibracao detectada no veiculo estacionado na Asa Sul', -15.7942, -47.8822, false, NOW() - INTERVAL '1 hour'),
  ((SELECT id FROM vehicles WHERE hardware_id = 'AA:BB:CC:DD:EE:02'), 'intrusion', 'Porta aberta detectada - Veiculo estacionado na Av. Paulista', -23.5505, -46.6333, false, NOW() - INTERVAL '30 minutes'),
  ((SELECT id FROM vehicles WHERE hardware_id = 'AA:BB:CC:DD:EE:01'), 'speeding', 'Velocidade acima de 120km/h detectada na BR-040', -15.8200, -47.9100, true, NOW() - INTERVAL '2 days');

-- Insert demo route history
INSERT INTO route_history (vehicle_id, start_time, end_time, total_distance_km, max_speed)
VALUES
  ((SELECT id FROM vehicles WHERE hardware_id = 'AA:BB:CC:DD:EE:01'), NOW() - INTERVAL '5 hours', NOW() - INTERVAL '4 hours', 15.3, 80),
  ((SELECT id FROM vehicles WHERE hardware_id = 'AA:BB:CC:DD:EE:02'), NOW() - INTERVAL '1 day', NOW() - INTERVAL '23 hours', 22.7, 95);

-- Insert route points for first route
INSERT INTO route_points (route_id, latitude, longitude, speed, recorded_at)
SELECT 
  (SELECT id FROM route_history ORDER BY id DESC LIMIT 1 OFFSET 1),
  lat, lng, spd, ts
FROM (VALUES 
  (-15.7900, -47.8800, 20, NOW() - INTERVAL '5 hours'),
  (-15.7920, -47.8810, 45, NOW() - INTERVAL '4 hours 50 minutes'),
  (-15.7940, -47.8820, 60, NOW() - INTERVAL '4 hours 40 minutes'),
  (-15.7960, -47.8840, 80, NOW() - INTERVAL '4 hours 30 minutes'),
  (-15.7980, -47.8860, 65, NOW() - INTERVAL '4 hours 20 minutes'),
  (-15.8000, -47.8880, 40, NOW() - INTERVAL '4 hours 10 minutes'),
  (-15.8020, -47.8900, 10, NOW() - INTERVAL '4 hours')
) AS t(lat, lng, spd, ts);
