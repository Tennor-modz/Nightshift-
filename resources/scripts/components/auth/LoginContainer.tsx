import React from 'react';
import { RouteComponentProps } from 'react-router-dom';
import LoginForm from '@/components/auth/LoginForm';
import TrashcoreLanding from '@/components/auth/TrashcoreLanding';

const LoginContainer = ({ history, location }: RouteComponentProps) => {
    const wantsSignIn = new URLSearchParams(location.search).get('signin') === '1';

    if (!wantsSignIn) {
        return <TrashcoreLanding onGetStarted={() => history.push('/auth/login?signin=1')} />;
    }

    return <LoginForm history={history} />;
};

export default LoginContainer;
