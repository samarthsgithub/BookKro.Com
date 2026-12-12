function RegisterForm() {
  return (
    <form>
      <label htmlFor="register-email">Email</label>
      <input id="register-email" type="email" />

      <label htmlFor="register-password">Password</label>
      <input id="register-password" type="password" />

      <button type="submit">Register</button>
    </form>
  );
}

export default RegisterForm;
