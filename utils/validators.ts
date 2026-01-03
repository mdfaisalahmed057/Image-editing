export const validateEmail = (email: string) => {
  return /^\S+@\S+\.\S+$/.test(email);
};

export const validatePassword = (pass: string) => {
  return pass.length >= 6;
};