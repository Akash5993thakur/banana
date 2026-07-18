import type { Category } from '@banana/shared';

export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
};

export type BookStackParamList = {
  Categories: undefined;
  CategoryDetail: { category: Category };
  BookingForm: { category: Category };
  BookingDetail: { bookingId: string };
};

export type BookingsStackParamList = {
  BookingList: undefined;
  BookingDetail: { bookingId: string };
};

export type HomeTabParamList = {
  Book: undefined;
  MyBookings: undefined;
};
