import { createBrowserRouter } from "react-router-dom";
import Root from "./root";
import LoginPage from "./routes/auth/login";
import Dashboard from "./routes/dashboard";
import DashboardHome from "./routes/dashboard/index";
import UserManagement from "./components/UserManagement";
import TeamManagement from "./components/TeamManagement";
import UserProfile from "./routes/dashboard/profile";
import TasksManage from "./routes/dashboard/tasks";
import Create from "./routes/dashboard/tasks/views/creates";
import TaskDetails from "./routes/dashboard/tasks/views/details";
import UserDetailPage from "./routes/dashboard/users/user-detail";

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
            element: <UserManagement />,
          },
          {
            path: "users/:id",
            element: <UserDetailPage />,
          },
          {
            path: "teams",
            element: <TeamManagement />,
          },
          {
            path: "profile",
            element: <UserProfile />,
          },
          {
            path: "tasks",
            element: <TasksManage/>
          },
          {
            path: "tasks/:taskId",
            element: <TaskDetails />,
          },
          {
            path: "tasks/create",
            element: <Create />
          }
        ],
      },
    ],
  },
]);

export default router;