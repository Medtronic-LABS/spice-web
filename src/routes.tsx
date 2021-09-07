import { Route, Switch, Redirect } from 'react-router-dom';

import { PROTECTED_ROUTES, PUBLIC_ROUTES } from './constants/route';
import Home from './containers/home/Home';
import Login from './containers/authentication/Login';
import Todo from './containers/todo/Todo';

const protectedRoutes: any = [
  {
    path: PROTECTED_ROUTES.home,
    exact: true,
    component: Home
  },
  {
    path: PROTECTED_ROUTES.todo,
    exact: true,
    component: Todo
  }
];

const publicRoutes = [
  {
    path: PUBLIC_ROUTES.login,
    exact: true,
    component: Login
  }
];

export const AppRoutes = () => {
  return (
    <Switch>
      {[...publicRoutes, ...protectedRoutes].map(
        (route: any, index: number) => (
          <Route
            path={route.path}
            exact={route.exact}
            key={index}
            render={(routeProps: any) => (
              <route.component key={routeProps.location.key} {...routeProps} />
            )}
          />
        )
      )}
      <Redirect exact={true} to={PUBLIC_ROUTES.login} />
    </Switch>
  );
};
