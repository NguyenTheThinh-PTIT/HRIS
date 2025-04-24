import { createBrowserRouter } from "react-router-dom";
import Root from "./root";
import LoginPage from "./routes/auth/login";
import Dashboard from "./routes/dashboard";
import DashboardHome from "./routes/dashboard/index";
import UsersPage from "./routes/dashboard/users/index";
import UserProfile from "./routes/dashboard/profile";
import TeamsManage from "./routes/dashboard/teams";

// Thêm một số console.log để debug
console.log("Creating browser router");

const router = createBrowserRouter([
  {
    path: "/",
    element: <Root />,
    errorElement: <div>Oops! Có lỗi xảy ra.</div>,
    children: [
      {
        index: true,
        element: <LoginPage />,
      },
      {
        path: "dashboard",
        element: <Dashboard />,
        children: [
          {
            index: true,
            element: <DashboardHome />,
          },
          {
            path: "users",
            element: <UsersPage />,
          },
          {
            path: "profile",
            element: <UserProfile />,
          },
          {
            path: 'teams',
            element: <TeamsManage/>
          },
        ],
      },
    ],
  },
]);

export default router;