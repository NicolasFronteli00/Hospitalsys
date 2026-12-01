import type { ReactElement } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { Page } from '@/components/routing/Page';
import { PublicOnly } from '@/components/routing/PublicOnly';
import { RequireAuth } from '@/components/routing/RequireAuth';
import { UnitGate } from '@/components/routing/UnitGate';
import { ACCOUNT_TAB_SLUGS, APPOINTMENT_TAB_SLUGS, BOOKING_BASE, ROUTES } from '@/constants/routing';
import { AccessPage } from '@/pages/public/AccessPage';
import { ForgotPasswordPage } from '@/pages/public/ForgotPasswordPage';
import { LoginPage } from '@/pages/public/LoginPage';
import { RegisterPage } from '@/pages/public/RegisterPage';
import { UnitSelectPage } from '@/pages/public/UnitSelectPage';
import { AccountPage } from '@/pages/patient/AccountPage';
import { AppointmentConfirmPage } from '@/pages/patient/AppointmentConfirmPage';
import { AppointmentDetailPage } from '@/pages/patient/AppointmentDetailPage';
import { MyAppointmentsPage } from '@/pages/patient/MyAppointmentsPage';
import { NewInsurancePage } from '@/pages/patient/NewInsurancePage';
import { PatientHomePage } from '@/pages/patient/PatientHomePage';
import { ScheduleCalendarPage } from '@/pages/patient/ScheduleCalendarPage';
import { ScheduleDonePage } from '@/pages/patient/ScheduleDonePage';
import { ScheduleShiftPage } from '@/pages/patient/ScheduleShiftPage';
import { ScheduleSpecialtyPage } from '@/pages/patient/ScheduleSpecialtyPage';
import { ScheduleSummaryPage } from '@/pages/patient/ScheduleSummaryPage';
import { ScheduleWaitlistPage } from '@/pages/patient/ScheduleWaitlistPage';
import { AdminHomePage } from '@/pages/admin/AdminHomePage';
import { AllAppointmentsPage } from '@/pages/admin/AllAppointmentsPage';
import { ClinicalStaffPage } from '@/pages/admin/ClinicalStaffPage';
import { NewDoctorPage } from '@/pages/admin/NewDoctorPage';
import { NewUserPage } from '@/pages/admin/NewUserPage';
import { UnitsPage } from '@/pages/admin/UnitsPage';
import { UsersPage } from '@/pages/admin/UsersPage';
import { DoctorAgendaPage } from '@/pages/doctor/DoctorAgendaPage';
import { DoctorHomePage } from '@/pages/doctor/DoctorHomePage';
import { DoctorSchedulePage } from '@/pages/doctor/DoctorSchedulePage';

const page = (title: string, element: ReactElement) => <Page title={title}>{element}</Page>;
const redirect = (to: string) => <Navigate to={to} replace />;

/** Todas as rotas do sistema. Cada grupo `RequireAuth` só deixa entrar o perfil indicado. */
export function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicOnly />}>
        <Route path={ROUTES.access} element={page('Acesso', <AccessPage />)} />
        <Route path={ROUTES.login} element={page('Entrar', <LoginPage />)} />
        <Route path={ROUTES.register} element={page('Criar conta', <RegisterPage />)} />
        <Route path={ROUTES.forgotPassword} element={page('Recuperar senha', <ForgotPasswordPage />)} />
      </Route>

      <Route element={<RequireAuth />}>
        <Route path={ROUTES.unitSelect} element={page('Selecionar unidade', <UnitGate><UnitSelectPage /></UnitGate>)} />
      </Route>

      <Route element={<RequireAuth roles={['patient']} />}>
        <Route element={<AppShell />}>
          <Route path="/paciente" element={redirect(ROUTES.patientHome)} />
          <Route path={ROUTES.patientHome} element={page('Painel principal', <PatientHomePage />)} />

          <Route path={BOOKING_BASE} element={redirect(ROUTES.scheduleSpecialty)} />
          <Route path={ROUTES.scheduleSpecialty} element={page('Agendar consulta — Escolher médico', <ScheduleSpecialtyPage />)} />
          <Route path={ROUTES.scheduleShift} element={page('Agendar consulta — Escolher turno', <ScheduleShiftPage />)} />
          <Route path={ROUTES.scheduleCalendar} element={page('Agendar consulta — Calendário e horários', <ScheduleCalendarPage />)} />
          <Route path={ROUTES.scheduleSummary} element={page('Agendar consulta — Resumo', <ScheduleSummaryPage />)} />
          <Route path={ROUTES.scheduleDone} element={page('Agendar consulta — Consulta agendada', <ScheduleDonePage />)} />
          <Route path={ROUTES.scheduleWaitlist} element={page('Agendar consulta — Lista de espera', <ScheduleWaitlistPage />)} />

          <Route path={ROUTES.myAppointments} element={redirect(`${ROUTES.myAppointments}/${APPOINTMENT_TAB_SLUGS.Próximos}`)} />
          <Route path={ROUTES.appointmentDetail} element={page('Meus agendamentos — Detalhes', <AppointmentDetailPage />)} />
          <Route path={ROUTES.appointmentConfirm} element={page('Meus agendamentos — Confirmar consulta', <AppointmentConfirmPage />)} />
          {/* :tab = proximas, realizadas ou canceladas (o título é definido pela própria tela) */}
          <Route path={`${ROUTES.myAppointments}/:tab`} element={<MyAppointmentsPage />} />

          <Route path={ROUTES.account} element={redirect(`${ROUTES.account}/${ACCOUNT_TAB_SLUGS.Perfil}`)} />
          <Route path={ROUTES.newInsurance} element={page('Minha conta — Adicionar convênio', <NewInsurancePage />)} />
          {/* :tab = perfil, convenios ou notificacoes */}
          <Route path={`${ROUTES.account}/:tab`} element={<AccountPage />} />
        </Route>
      </Route>

      <Route element={<RequireAuth roles={['admin']} />}>
        <Route element={<AppShell />}>
          <Route path="/admin" element={redirect(ROUTES.adminHome)} />
          <Route path={ROUTES.adminHome} element={page('Início ADM', <AdminHomePage />)} />
          <Route path={ROUTES.newDoctor} element={page('Registrar médico', <NewDoctorPage />)} />
          <Route path={ROUTES.clinicalStaff} element={page('Corpo clínico', <ClinicalStaffPage />)} />
          <Route path={ROUTES.allAppointments} element={page('Consultas agendadas', <AllAppointmentsPage />)} />
          <Route path={ROUTES.users} element={page('Usuários', <UsersPage />)} />
          <Route path={ROUTES.newUser} element={page('Usuários — Novo usuário', <NewUserPage />)} />
          <Route path={ROUTES.units} element={page('Unidades', <UnitsPage />)} />
        </Route>
      </Route>

      <Route element={<RequireAuth roles={['doctor']} />}>
        <Route element={<AppShell />}>
          <Route path="/medico" element={redirect(ROUTES.doctorHome)} />
          <Route path={ROUTES.doctorHome} element={page('Painel do médico', <DoctorHomePage />)} />
          <Route path={ROUTES.doctorSchedule} element={page('Definir escala', <DoctorSchedulePage />)} />
          <Route path={ROUTES.doctorAgenda} element={page('Meus agendamentos', <DoctorAgendaPage />)} />
        </Route>
      </Route>

      <Route path="*" element={redirect(ROUTES.access)} />
    </Routes>
  );
}
