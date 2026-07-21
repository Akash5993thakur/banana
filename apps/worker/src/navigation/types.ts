export type AuthStackParamList = {
  Auth: undefined;
};

export type JobsStackParamList = {
  JobsList: undefined;
  JobRequestDetail: { bookingId: string };
  ActiveJob: { bookingId: string };
};

export type HomeTabParamList = {
  Home: undefined;
  JobsTab: undefined;
  History: undefined;
  Profile: undefined;
};
