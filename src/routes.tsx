import { useSelector } from 'react-redux';
import { Route, Switch, Redirect } from 'react-router-dom';

import { PROTECTED_ROUTES, PUBLIC_ROUTES } from './constants/route';
import Home from './containers/home/Home';
import Login from './containers/authentication/Login';
import ResetPassword from './containers/authentication/ResetPassword';
import Todo from './containers/todo/Todo';
import ForgotPassword from './containers/authentication/ForgotPassword';
import { getIsLoggedInSelector } from './store/user/selectors';
import Region from './containers/region/Region';
import CreateRegion from './containers/createRegion/CreateRegion';
import RegionDetail from './containers/region/RegionDetail';
import { AppLayout } from './components/appLayout/AppLayout';
import MedicationList from './containers/medication/MedicationList';
import OperatingUnitList from './containers/operatingUnit/OperatingUnit';
import AccountList from './containers/account/AccountList';
import AddMedication from './containers/medication/AddMedication';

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
  },
  {
    path: PROTECTED_ROUTES.region,
    exact: true,
    component: Region
  },
  {
    path: PROTECTED_ROUTES.createRegion,
    exact: true,
    component: CreateRegion
  },
  {
    path: PROTECTED_ROUTES.regionSummary,
    exact: true,
    component: RegionDetail
  },
  {
    path: PROTECTED_ROUTES.medicationByRegion,
    exact: true,
    component: MedicationList
  },
  {
    path: PROTECTED_ROUTES.ou,
    exact: true,
    component: OperatingUnitList
  },
  {
    path: PROTECTED_ROUTES.accountByRegion,
    exact: true,
    component: AccountList
  },
  {
    path: PROTECTED_ROUTES.createMedication,
    exact: true,
    component: AddMedication
  }
];

const publicRoutes = [
  {
    path: PUBLIC_ROUTES.login,
    exact: true,
    component: Login
  },
  {
    path: PUBLIC_ROUTES.forgotPassword,
    exact: true,
    component: ForgotPassword
  },
  {
    path: PUBLIC_ROUTES.resetPassword,
    exact: true,
    component: ResetPassword
  }
];

export const AppRoutes = () => {
  const isLoggedIn = useSelector(getIsLoggedInSelector);
  return isLoggedIn ? (
    <AppLayout>
      <Switch>
        {protectedRoutes.map((route: any, index: number) => (
          <Route
            path={route.path}
            exact={route.exact}
            key={index}
            render={(routeProps: any) => <route.component key={routeProps.location.key} {...routeProps} />}
          />
        ))}
        <Redirect exact={true} to={PROTECTED_ROUTES.region} />
      </Switch>
    </AppLayout>
  ) : (
    <Switch>
      {publicRoutes.map((route: any, index: number) => (
        <Route
          path={route.path}
          exact={route.exact}
          key={index}
          render={(routeProps: any) => <route.component key={routeProps.location.key} {...routeProps} />}
        />
      ))}
      <Redirect exact={true} to={PUBLIC_ROUTES.login} />
    </Switch>
  );
};
