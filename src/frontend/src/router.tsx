import Layout from "@/components/Layout";
import BoardPage from "@/pages/BoardPage";
import PictureDetailPage from "@/pages/PictureDetailPage";
import UploadPage from "@/pages/UploadPage";
import {
  Outlet,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";

const rootRoute = createRootRoute({
  component: () => (
    <Layout>
      <Outlet />
    </Layout>
  ),
});

const boardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: BoardPage,
});

const uploadRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/upload",
  component: UploadPage,
});

const pictureDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/picture/$id",
  component: PictureDetailPage,
});

const routeTree = rootRoute.addChildren([
  boardRoute,
  uploadRoute,
  pictureDetailRoute,
]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
