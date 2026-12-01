import { createContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ApiError, tokenStore } from '@/api/client';
import {
  appointmentsApi, authApi, doctorsApi, meApi, usersApi, type AuthResponse,
} from '@/api/services';
import { ACCOUNT_TAB_SLUGS, BOOKING_BASE, HOME_PATH, ROUTES } from '@/constants/routing';
import { useToast } from '@/hooks/useToast';
import { unitStore } from '@/services/unitStore';
import {
  validateDoctorInput, validateInsuranceCard, validateProfile, validateRegistration, validateStaffUser,
} from '@/services/validators';
import type {
  Account, Appointment, BookingState, Doctor, DoctorInput, ProfileInput,
  RegisterFormValues, Role, StaffUser, StaffUserInput, View,
} from '@/types';
import { toIsoDate } from '@/utils/format';

const INITIAL_BOOKING: BookingState = {
  doctorId: null, shift: 0, monthOffset: 0, day: null, time: null, rescheduleId: null,
};

export interface ActionFailure {
  message: string;
  /** campo recusado pelo servidor (ex.: "email", "crm") */
  field?: string;
}
/** `null` = sucesso. */
export type ActionResult = Promise<ActionFailure | null>;

export interface AppContextValue {
  /** Vai para uma tela pelo nome (usa o React Router). */
  go: (view: View) => void;
  toastMessage: string;
  booting: boolean;

  doctors: Doctor[];
  staff: StaffUser[];
  appointments: Appointment[];
  /** Médicos que atuam na unidade ativa (com ou sem escala publicada). */
  unitDoctors: Doctor[];
  /** Médicos da unidade ativa que já publicaram escala: o que o paciente pode agendar. */
  bookableDoctors: Doctor[];
  /** Equipe da unidade ativa (quem atua em todas as unidades também aparece). */
  unitStaff: StaffUser[];
  /** Consultas dos médicos da unidade ativa. */
  unitAppointments: Appointment[];
  getDoctor: (id: string) => Doctor | undefined;

  me: Account | null;
  role: Role | null;
  userName: string;
  currentDoctor: Doctor | null;
  unitIndex: number;
  login: (identifier: string, password: string) => ActionResult;
  logout: () => void;
  chooseUnit: (index: number) => void;
  changeUnit: (index: number) => void;

  registerPatient: (values: RegisterFormValues) => ActionResult;
  registerAdminAccount: (values: RegisterFormValues) => ActionResult;
  createDoctor: (input: DoctorInput) => ActionResult;
  createStaffUser: (input: StaffUserInput) => ActionResult;

  booking: BookingState;
  selectedDoctor: Doctor | null;
  /** Turno em uso no agendamento (sempre um dos turnos em que o médico atende). */
  bookingShift: number;
  selectDoctor: (id: string) => void;
  selectShift: (index: number) => void;
  changeMonth: (delta: number) => void;
  selectDay: (timestamp: number) => void;
  selectTime: (time: string) => void;
  confirmBooking: () => Promise<void>;
  startReschedule: (appointmentId: string) => void;
  joinWaitlist: () => void;
  /** Zera dia e horário escolhidos e mantém o mesmo médico (chamada pela tela "Consulta agendada"). */
  clearBookingChoices: () => void;

  selectedAppointment: Appointment | null;
  openAppointment: (id: string, view: View) => void;
  confirmPresence: () => Promise<void>;
  cancelingAppointment: Appointment | null;
  requestCancel: (id: string) => void;
  confirmCancel: () => Promise<void>;
  dismissCancel: () => void;
  deleteAppointment: (id: string) => Promise<void>;

  saveProfile: (input: ProfileInput) => ActionResult;
  addInsurance: (input: { operator: string; plan: string; cardNumber: string }) => ActionResult;
  removeInsurance: (id: string) => Promise<void>;

  doctorFilter: string;
  setDoctorFilter: (doctorId: string) => void;
  viewDoctorAppointments: (doctorId: string) => void;
  deleteDoctor: (id: string) => Promise<void>;
  toggleStaff: (id: string) => Promise<void>;
  saveSchedule: (weekdays: number[], unitIndex: number, shifts: number[], slotMinutes: number) => ActionResult;
}

export const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const { message: toastMessage, showToast } = useToast();

  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [booting, setBooting] = useState(() => tokenStore.get() !== null);
  const [me, setMe] = useState<Account | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [staff, setStaff] = useState<StaffUser[]>([]);
  const [chosenUnit, setChosenUnit] = useState(() => unitStore.get());
  const [booking, setBooking] = useState<BookingState>(INITIAL_BOOKING);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string | null>(null);
  const [cancelingId, setCancelingId] = useState<string | null>(null);
  const [doctorFilter, setDoctorFilter] = useState('');

  // ----- derivados -----
  const role = me?.role ?? null;
  const currentDoctor = useMemo(
    () => (role === 'doctor' ? doctors.find((d) => d.userId === me?.id) ?? null : null),
    [role, doctors, me],
  );
  const userName = currentDoctor?.name ?? me?.name ?? '';
  // O médico não escolhe unidade ao entrar: a unidade dele é a da escala que ele publica.
  const unitIndex = role === 'doctor' && currentDoctor ? currentDoctor.unitIndex : chosenUnit;

  // Dados separados pela unidade ativa (o administrador só vê quem atua nela).
  const unitDoctors = useMemo(() => doctors.filter((d) => d.unitIndex === unitIndex), [doctors, unitIndex]);
  const bookableDoctors = useMemo(() => unitDoctors.filter((d) => d.weekdays.length > 0), [unitDoctors]);
  const unitStaff = useMemo(
    () => staff.filter((u) => u.unitIndex === null || u.unitIndex === unitIndex),
    [staff, unitIndex],
  );
  const unitAppointments = useMemo(() => {
    const ids = new Set(unitDoctors.map((d) => d.id));
    return appointments.filter((a) => ids.has(a.doctorId));
  }, [appointments, unitDoctors]);

  const selectedDoctor = doctors.find((d) => d.id === booking.doctorId) ?? bookableDoctors[0] ?? null;
  const bookingShift = selectedDoctor && !selectedDoctor.shifts.includes(booking.shift) ? selectedDoctor.shifts[0] ?? 0 : booking.shift;
  const selectedAppointment = appointments.find((a) => a.id === selectedAppointmentId) ?? null;
  const cancelingAppointment = appointments.find((a) => a.id === cancelingId) ?? null;

  const getDoctor = (id: string) => doctors.find((d) => d.id === id);

  // ----- carregamento de dados (API) -----
  const refreshDoctors = async () => setDoctors(await doctorsApi.list());
  const refreshAppointments = async () => setAppointments(await appointmentsApi.list());
  const refreshStaff = async () => setStaff(await usersApi.list());
  const loadWorkspace = async (account: Account): Promise<Doctor[]> => {
    const [list] = await Promise.all([
      doctorsApi.list(),
      refreshAppointments(),
      account.role === 'admin' ? refreshStaff() : Promise.resolve(),
    ]);
    setDoctors(list);
    return list;
  };

  // Restaura a sessão quando o navegador já tem um token válido.
  useEffect(() => {
    if (!tokenStore.get()) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const account = await meApi.get();
        await loadWorkspace(account);
        if (cancelled) return;
        setMe(account);
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) tokenStore.clear();
      } finally {
        if (!cancelled) setBooting(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // ----- navegação (React Router) e sessão -----
  const go = (view: View) => navigate(ROUTES[view]);

  // Ao sair da área de agendamento (ou recomeçar depois de um reagendamento) o agendamento começa limpo.
  useEffect(() => {
    const inBooking = pathname.startsWith(BOOKING_BASE);
    const restartingAfterReschedule = pathname === ROUTES.scheduleSpecialty && booking.rescheduleId !== null;
    if (!inBooking || restartingAfterReschedule) setBooking(INITIAL_BOOKING);
    setCancelingId(null);
  }, [pathname]);

  const endSession = () => {
    tokenStore.clear();
    setMe(null);
    setDoctors([]);
    setAppointments([]);
    setStaff([]);
    go('access');
  };

  const startSession = async (auth: AuthResponse) => {
    tokenStore.set(auth.token);
    const list = await loadWorkspace(auth.user);
    setMe(auth.user);
    if (auth.user.role === 'doctor') {
      // Médico não seleciona unidade: vai direto ao painel, ou a "Definir escala" se ainda não publicou a escala.
      const mine = list.find((d) => d.userId === auth.user.id);
      go(mine && mine.weekdays.length > 0 ? 'doctorHome' : 'doctorSchedule');
      return;
    }
    go('unitSelect');
  };

  /** Executa uma ação e devolve a falha (ou null). Sessão expirada derruba o login. */
  const attempt = async (action: () => Promise<void>): Promise<ActionFailure | null> => {
    try {
      await action();
      return null;
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 401 && tokenStore.get()) endSession();
        return { message: error.message, field: error.field };
      }
      return { message: 'Erro inesperado. Tente novamente.' };
    }
  };

  /** Como `attempt`, mas mostra a falha em um aviso (para botões sem formulário). */
  const guard = async (action: () => Promise<void>): Promise<void> => {
    const failure = await attempt(action);
    if (failure) showToast(failure.message, 5000);
  };

  const invalid = (message: string) => new ApiError(message, 400);

  const login = (identifier: string, password: string): ActionResult =>
    attempt(async () => {
      if (!identifier.trim() || !password) throw invalid('Informe seu e-mail, CPF ou cartão do SUS e a senha.');
      await startSession(await authApi.login(identifier.trim(), password));
    });

  const logout = () => endSession();

  const chooseUnit = (index: number) => {
    unitStore.set(index);
    setChosenUnit(index);
    navigate((role && HOME_PATH[role]) || ROUTES.access);
  };

  const changeUnit = (index: number) => {
    if (role === 'doctor') return; // a unidade do médico vem da escala dele
    unitStore.set(index);
    setChosenUnit(index);
    // o médico escolhido pode ser de outra unidade: recomeça o agendamento
    setBooking(INITIAL_BOOKING);
    if (pathname.startsWith(BOOKING_BASE)) navigate(ROUTES.scheduleSpecialty, { replace: true });
    showToast('Unidade alterada');
  };

  // ----- cadastros -----
  const registerPatient = (values: RegisterFormValues): ActionResult =>
    attempt(async () => {
      const problem = validateRegistration({ ...values, accountType: 'patient' });
      if (problem) throw invalid(problem.error);
      await startSession(await authApi.registerPatient(values));
      showToast('Conta criada');
    });

  const registerAdminAccount = (values: RegisterFormValues): ActionResult =>
    attempt(async () => {
      const problem = validateRegistration({ ...values, accountType: 'admin' });
      if (problem) throw invalid(problem.error);
      await startSession(await authApi.registerAdmin(values));
      showToast('Conta de administrador criada');
    });

  const createDoctor = (input: DoctorInput): ActionResult =>
    attempt(async () => {
      const message = validateDoctorInput(input);
      if (message) throw invalid(message);
      await doctorsApi.create({ ...input, unitIndex });
      await Promise.all([refreshDoctors(), refreshStaff()]);
      showToast('Médico registrado');
      go('clinicalStaff');
    });

  const createStaffUser = (input: StaffUserInput): ActionResult =>
    attempt(async () => {
      const message = validateStaffUser(input);
      if (message) throw invalid(message);
      await usersApi.create({ ...input, unitIndex });
      await refreshStaff();
      showToast('Usuário criado');
      go('users');
    });

  // ----- agendamento -----
  const patchBooking = (patch: Partial<BookingState>) => setBooking((b) => ({ ...b, ...patch }));
  const selectDoctor = (id: string) =>
    patchBooking({ doctorId: id, shift: doctors.find((d) => d.id === id)?.shifts[0] ?? 0, day: null, time: null });
  const selectShift = (index: number) => patchBooking({ shift: index, day: null, time: null });
  const changeMonth = (delta: number) =>
    setBooking((b) => ({ ...b, monthOffset: Math.max(0, b.monthOffset + delta), day: null, time: null }));
  const selectDay = (timestamp: number) => patchBooking({ day: timestamp, time: null });
  const selectTime = (time: string) => patchBooking({ time });

  const confirmBooking = () =>
    guard(async () => {
      if (!selectedDoctor || booking.day === null || !booking.time) return;
      const slot = { doctorId: selectedDoctor.id, date: toIsoDate(new Date(booking.day)), time: booking.time };
      if (booking.rescheduleId) {
        await appointmentsApi.reschedule(booking.rescheduleId, slot);
        await refreshAppointments();
        showToast('Consulta reagendada');
        go('myAppointments');
        return;
      }
      const created = await appointmentsApi.create(slot);
      await refreshAppointments();
      setSelectedAppointmentId(created.id);
      // o agendamento só é limpo depois que a tela de confirmação abre (clearBookingChoices): limpar antes
      // faria a tela de resumo, ainda visível por um instante, redirecionar e cancelar a ida para a confirmação
      go('scheduleDone');
    });

  const startReschedule = (appointmentId: string) => {
    const appointment = appointments.find((a) => a.id === appointmentId);
    if (!appointment) return;
    setBooking({ ...INITIAL_BOOKING, doctorId: appointment.doctorId, rescheduleId: appointmentId });
    go('scheduleShift');
  };

  const clearBookingChoices = () => setBooking((b) => ({ ...INITIAL_BOOKING, doctorId: b.doctorId }));

  const joinWaitlist = () => {
    showToast('Você está na lista de espera');
    go('scheduleSpecialty');
  };

  // ----- consultas -----
  const openAppointment = (id: string, next: View) => {
    setSelectedAppointmentId(id);
    go(next);
  };

  const confirmPresence = () =>
    guard(async () => {
      if (!selectedAppointmentId) return;
      await appointmentsApi.confirm(selectedAppointmentId);
      await refreshAppointments();
      showToast('Presença confirmada');
      go('myAppointments');
    });

  const requestCancel = (id: string) => setCancelingId(id);
  const dismissCancel = () => setCancelingId(null);

  const confirmCancel = () =>
    guard(async () => {
      if (!cancelingId) return;
      await appointmentsApi.cancel(cancelingId);
      setCancelingId(null);
      await refreshAppointments();
      showToast('Consulta cancelada');
    });

  const deleteAppointment = (id: string) =>
    guard(async () => {
      await appointmentsApi.remove(id);
      await refreshAppointments();
      showToast('Consulta excluída');
    });

  // ----- conta do paciente -----
  const saveProfile = (input: ProfileInput): ActionResult =>
    attempt(async () => {
      const message = validateProfile(input);
      if (message) throw invalid(message);
      setMe(await meApi.update(input));
      await refreshAppointments();
      showToast('Dados salvos');
    });

  const addInsurance = (input: { operator: string; plan: string; cardNumber: string }): ActionResult =>
    attempt(async () => {
      const message = validateInsuranceCard(input.cardNumber);
      if (message) throw invalid(message);
      setMe(await meApi.addInsurance(input));
      showToast('Convênio adicionado');
      navigate(`${ROUTES.account}/${ACCOUNT_TAB_SLUGS.Convênios}`);
    });

  const removeInsurance = (id: string) =>
    guard(async () => {
      setMe(await meApi.removeInsurance(id));
      showToast('Convênio removido');
    });

  // ----- administração e médico -----
  const viewDoctorAppointments = (doctorId: string) => {
    setDoctorFilter(doctorId);
    go('allAppointments');
  };

  const deleteDoctor = (id: string) =>
    guard(async () => {
      const doctor = doctors.find((d) => d.id === id);
      await doctorsApi.remove(id);
      // some da tela imediatamente...
      setDoctors((list) => list.filter((d) => d.id !== id));
      setAppointments((list) => list.filter((a) => a.doctorId !== id));
      if (doctor) setStaff((list) => list.filter((u) => u.id !== doctor.userId));
      setDoctorFilter('');
      // ...e confere com o servidor: se o médico ainda existir lá, avisa em vez de esconder o problema
      const fresh = await doctorsApi.list();
      setDoctors(fresh);
      if (fresh.some((d) => d.id === id)) throw new ApiError('O servidor não conseguiu excluir este médico. Veja a janela do back-end.', 500);
      await Promise.all([refreshAppointments(), refreshStaff()]);
      showToast('Médico excluído');
    });

  const toggleStaff = (id: string) =>
    guard(async () => {
      await usersApi.toggle(id);
      await refreshStaff();
    });

  const saveSchedule = (weekdays: number[], scheduleUnit: number, shifts: number[], slotMinutes: number): ActionResult =>
    attempt(async () => {
      await doctorsApi.saveSchedule(weekdays, scheduleUnit, shifts, slotMinutes);
      await refreshDoctors();
      showToast('Escala publicada');
    });

  const value: AppContextValue = {
    go, toastMessage, booting,
    doctors, staff, appointments, unitDoctors, bookableDoctors, unitStaff, unitAppointments, getDoctor,
    me, role, userName, currentDoctor, unitIndex, login, logout, chooseUnit, changeUnit,
    registerPatient, registerAdminAccount, createDoctor, createStaffUser,
    booking, selectedDoctor, bookingShift, selectDoctor, selectShift, changeMonth, selectDay, selectTime,
    confirmBooking, startReschedule, joinWaitlist, clearBookingChoices,
    selectedAppointment, openAppointment, confirmPresence,
    cancelingAppointment, requestCancel, confirmCancel, dismissCancel, deleteAppointment,
    saveProfile, addInsurance, removeInsurance,
    doctorFilter, setDoctorFilter, viewDoctorAppointments, deleteDoctor, toggleStaff, saveSchedule,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
