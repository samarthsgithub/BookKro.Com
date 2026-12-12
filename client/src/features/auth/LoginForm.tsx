function LoginForm() {
  return (
    <form>
      <label htmlFor="login-email">Email</label>
      <input id="login-email" type="email" />

      <label htmlFor="login-password">Password</label>
      <input id="login-password" type="password" />

      <button type="submit">Log in</button>
    </form>
  );
}

export default LoginForm;
