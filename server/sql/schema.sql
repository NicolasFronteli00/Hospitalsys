-- Hospital HealthTech: esquema SQLite (banco embutido, um único arquivo)
-- Datas em texto aaaa-mm-dd, horários em texto hh:mm, listas em JSON (texto), verdadeiro/falso em 0/1.

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('patient', 'doctor', 'admin', 'reception')),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  cpf TEXT UNIQUE,
  birth_date TEXT,
  phone TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  password_hash TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  -- unidade onde atua (recepção/administrador). NULL = atua em todas. Médicos usam doctors.unit_index.
  unit_index INTEGER,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS insurances (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  operator_name TEXT NOT NULL,
  plan TEXT NOT NULL DEFAULT '',
  card_last4 TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS doctors (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  specialty TEXT NOT NULL,
  crm TEXT NOT NULL UNIQUE,
  available_today INTEGER NOT NULL DEFAULT 1,
  unit_index INTEGER NOT NULL DEFAULT 0,
  -- turnos de atendimento: 1 = manhã, 2 = tarde, 3 = manhã e tarde
  shift_mask INTEGER NOT NULL DEFAULT 3,
  -- intervalo entre consultas, em minutos (15, 30 ou 60)
  slot_minutes INTEGER NOT NULL DEFAULT 30,
  weekdays TEXT NOT NULL DEFAULT '[]',
  accepted_insurers TEXT NOT NULL DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS appointments (
  id TEXT PRIMARY KEY,
  patient_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  doctor_id TEXT NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  appointment_date TEXT NOT NULL,
  appointment_time TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Próximos' CHECK (status IN ('Próximos', 'Realizados', 'Cancelados')),
  confirmed INTEGER NOT NULL DEFAULT 0,
  protocol TEXT,
  -- duração da consulta em minutos (o intervalo do médico no momento do agendamento)
  duration_minutes INTEGER NOT NULL DEFAULT 30,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  -- 1 enquanto a consulta ocupa o horário, NULL quando cancelada (libera o horário).
  -- Junto com a chave única abaixo, impede dois agendamentos ativos no mesmo médico, dia e horário.
  slot_lock INTEGER DEFAULT 1,
  UNIQUE (doctor_id, appointment_date, appointment_time, slot_lock)
);

CREATE INDEX IF NOT EXISTS idx_appointments_patient ON appointments (patient_id);
