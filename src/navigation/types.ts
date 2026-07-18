import type { UserRole } from '../types';

export type AuthStackParamList = {
  RoleSelect: undefined;
  Login: { role: UserRole };
  Signup: { role: UserRole };
};

export type CustomerStackParamList = {
  CustomerHome: undefined;
};

export type WorkerStackParamList = {
  WorkerHome: undefined;
};
