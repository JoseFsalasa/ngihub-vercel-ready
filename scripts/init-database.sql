-- Database initialization script for Neon
CREATE TABLE IF NOT EXISTS oportunidades (
  id VARCHAR(255) PRIMARY KEY,
  vendedor VARCHAR(255) NOT NULL,
  cliente VARCHAR(255) NOT NULL,
  oportunidad VARCHAR(255) NOT NULL,
  avance TEXT,
  proximo_paso TEXT,
  paso_completado BOOLEAN DEFAULT FALSE,
  source VARCHAR(100) DEFAULT 'api',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_oportunidades_created_at ON oportunidades(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_oportunidades_vendedor ON oportunidades(vendedor);
CREATE INDEX IF NOT EXISTS idx_oportunidades_cliente ON oportunidades(cliente);

-- Insert sample data
INSERT INTO oportunidades (id, vendedor, cliente, oportunidad, avance, source) VALUES
('demo-001', 'Carlos Redondo', 'Acme Corp', 'Renovación Servidores 2025', 'Presupuesto enviado. A la espera de aprobación de finanzas.', 'manual_setup'),
('demo-002', 'Luis Lopez', 'Tech Industries', 'Soporte Premium Anual', 'Contrato firmado. Pasa a operaciones para la implementación.', 'manual_setup'),
('demo-003', 'Ana Fuentes', 'Innovate Solutions', 'Consultoría de Seguridad Cloud', 'Reunión programada para el miércoles 28 a las 3 PM con Claudio Avendaño.', 'manual_setup')
ON CONFLICT (id) DO NOTHING;
