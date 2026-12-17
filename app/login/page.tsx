import Page from "../../components/Page";
import LoginForm from "../../components/LoginForm";

export const metadata = { title: "Login | X GYM" };

export default function Login() {
  return (
    <Page title="Login" intro="For X GYM members.">
      <LoginForm />
    </Page>
  );
}
