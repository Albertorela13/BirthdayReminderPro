import Header from "../Header";

export default function HeaderExample() {
  return (
    <Header
      userEmail="usuario@ejemplo.com"
      onLogout={() => console.log("Logout clicked")}
    />
  );
}
