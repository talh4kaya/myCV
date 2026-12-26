import { Component, type ReactNode, type ErrorInfo } from 'react';
import ErrorPage from './ErrorPage';

type Props = {
    children: ReactNode;
    fallback?: ReactNode;
};

type State = {
    hasError: boolean;
};

/**
 * Tüm site beyaz ekrana düşmesin diye en üst seviye error boundary.
 * Beklenmedik bir hatada "Something went wrong" sayfası (ErrorPage) görünür.
 */
class ErrorBoundary extends Component<Props, State> {
    state: State = { hasError: false };

    static getDerivedStateFromError(): State {
        return { hasError: true };
    }

    componentDidCatch(error: Error, info: ErrorInfo): void {
        // Üretimde sadece console'a düşüyor, kullanıcı görmüyor
        console.error('Site error:', error, info);
    }

    handleReload = () => {
        // Soft reset — full reload
        window.location.assign(window.location.pathname);
    };

    render() {
        if (this.state.hasError) {
            if (this.props.fallback) return this.props.fallback;
            return <ErrorPage onReload={this.handleReload} />;
        }
        return this.props.children;
    }
}

export default ErrorBoundary;
