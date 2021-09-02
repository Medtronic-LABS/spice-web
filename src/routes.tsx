import { Route, Switch, Redirect } from 'react-router-dom';

import Home from './containers/home/Home';
import Todo from './containers/todo/Todo';

const routes: any = [
  {
    path: '/home',
    exact: true,
    component: Home
  },
  {
    path: '/todo',
    exact: true,
    component: Todo
  }
];
export const AppRoutes = () => {
  return (
    <Switch>
      {
        routes.map((route: any, index: number) => (
          <Route
            path={route.path}
            exact={route.exact}
            key={index}
            render={(routeProps: any) => <route.component key={routeProps.location.key} {...routeProps} />}
          />
        ))}
      <Redirect exact={true} to='/home' />
    </Switch>
  );
};
