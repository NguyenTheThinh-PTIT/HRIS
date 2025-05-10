import { createBrowserRouter } from "react-router-dom";
import Root from "./root";
import LoginPage from "./routes/auth/login";
import Dashboard from "./routes/dashboard";
import DashboardHome from "./routes/dashboard/index";
import UserProfile from "./routes/dashboard/profile";
import TasksManage from "./routes/dashboard/tasks";
import Create from "./routes/dashboard/tasks/views/creates";
import TaskDetails from "./routes/dashboard/tasks/views/details";
import UserDetailPage from "./routes/dashboard/users/user-detail";
import TeamList from './components/team/TeamList';
import TeamMembers from './components/team/TeamMembers';
import UserList from './components/user/UserList';
import ProjectsPage from './routes/dashboard/projects';
import CalendarPage from './routes/dashboard/calendar';
import DocumentsPage from './routes/dashboard/documents';
import SettingsPage from './routes/dashboard/settings';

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
            element: <UserList />,
          },
          {
            path: "users/:id",
            element: <UserDetailPage />,
          },
          {
            path: "teams",
            element: <TeamList />,
          },
          {
            path: "teams/:teamId/members",
            element: <TeamMembers />,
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
          },
          {
            path: "projects",
            element: <ProjectsPage />,
          },
          {
            path: "calendar",
            element: <CalendarPage />,
          },
          {
            path: "documents",
            element: <DocumentsPage />,
          },
          {
            path: "settings",
            element: <SettingsPage />,
          },
        ],
      },
    ],
  },
]);

export default router;