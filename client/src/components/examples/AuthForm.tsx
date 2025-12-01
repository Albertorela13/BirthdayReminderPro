import AuthForm from "../AuthForm";

export default function AuthFormExample() {
  return (
    <AuthForm
      mode="login"
      onSubmit={(email, password) =>
        console.log("Auth submit:", { email, password })
      }
      onSwitchMode={() => console.log("Switch mode")}
    />
  );
}
