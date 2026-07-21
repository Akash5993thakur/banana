import type { Category, Service } from '@banana/shared';

export type AuthStackParamList = {
  Auth: undefined;
};

export type BookStackParamList = {
  Home: undefined;
  ServiceList: { category: Category };
  BookingForm: { category: Category; service: Service };
  BookingDetail: { bookingId: string };
};

export type BookingsStackParamList = {
  BookingList: undefined;
  BookingDetail: { bookingId: string };
};

export type ProfileStackParamList = {
  Profile: undefined;
  Addresses: undefined;
};

export type HomeTabParamList = {
  Book: undefined;
  MyBookings: undefined;
  ProfileTab: undefined;
};
