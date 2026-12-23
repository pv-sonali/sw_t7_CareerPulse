
function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  return (
    <main className="dashboard">
      <h1>Welcome to CareerPulse</h1>
      <p>Hello, {user?.name || "User"}!</p>
      <p>Your authentication was successful.</p>
      <button onClick={handleLogout}>Logout</button>
    </main>
  );
}

export default Dashboard;
