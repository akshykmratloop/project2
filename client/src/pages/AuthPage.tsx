import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useMutation, useQuery } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { Eye, EyeOff, Mail, Lock, User, ArrowLeft, Loader2, Monitor, ShieldCheck, Zap, BarChart3, Globe, Bot, Star } from 'lucide-react';
import { SiGoogle, SiApple } from 'react-icons/si';
import { Logo } from '@/components/Logo';

type AuthMode = 'login' | 'register' | 'forgot-password' | 'reset-password' | '2fa';

function PasswordField({
  id,
  value,
  onChange,
  show,
  onToggle,
  label,
  placeholder = "Enter your password",
  testId,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  show: boolean;
  onToggle: () => void;
  label: string;
  placeholder?: string;
  testId: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-sm font-medium">{label}</Label>
      <div className="relative">
        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          id={id}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="pl-10 pr-10"
          required
          data-testid={testId}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute right-1 top-1/2 -translate-y-1/2"
          onClick={onToggle}
          tabIndex={-1}
          data-testid={`button-toggle-${id}`}
        >
          {show ? <EyeOff className="w-4 h-4 text-muted-foreground" /> : <Eye className="w-4 h-4 text-muted-foreground" />}
        </Button>
      </div>
    </div>
  );
}

function SocialButtons({ onSocialLogin, providers }: { onSocialLogin: (provider: string) => void; providers?: { google: boolean; microsoft: boolean; apple: boolean } }) {
  return (
    <div className="flex gap-3">
      <Button
        type="button"
        variant="outline"
        className={`flex-1 gap-2 font-medium ${!providers?.google ? 'opacity-50' : ''}`}
        onClick={() => onSocialLogin('google')}
        data-testid="button-login-google"
      >
        <SiGoogle className="w-4 h-4 text-[#4285F4]" />
        Google
      </Button>
      <Button
        type="button"
        variant="outline"
        className={`flex-1 gap-2 font-medium ${!providers?.microsoft ? 'opacity-50' : ''}`}
        onClick={() => onSocialLogin('microsoft')}
        data-testid="button-login-microsoft"
      >
        <Monitor className="w-4 h-4 text-[#00BCF2]" />
        Microsoft
      </Button>
      <Button
        type="button"
        variant="outline"
        className={`flex-1 gap-2 font-medium ${!providers?.apple ? 'opacity-50' : ''}`}
        onClick={() => onSocialLogin('apple')}
        data-testid="button-login-apple"
      >
        <SiApple className="w-4 h-4" />
        Apple
      </Button>
    </div>
  );
}

function Divider() {
  return (
    <div className="relative my-6">
      <div className="absolute inset-0 flex items-center">
        <span className="w-full border-t border-border" />
      </div>
      <div className="relative flex justify-center text-xs uppercase">
        <span className="bg-card px-3 text-muted-foreground">or continue with email</span>
      </div>
    </div>
  );
}

const features = [
  {
    icon: Bot,
    title: "AI-Powered Chatbots",
    description: "Build intelligent bots with visual flow builder and NLP",
  },
  {
    icon: Globe,
    title: "Omnichannel Reach",
    description: "WhatsApp, Instagram, Messenger, Telegram & more",
  },
  {
    icon: Zap,
    title: "Automation at Scale",
    description: "Broadcasts, drip campaigns, and smart triggers",
  },
  {
    icon: BarChart3,
    title: "Advanced Analytics",
    description: "Real-time insights to optimize engagement",
  },
];

function BrandShowcase() {
  return (
    <div className="hidden lg:flex lg:flex-1 relative overflow-hidden items-center justify-center p-12">
      <div className="absolute inset-0" style={{ background: 'var(--gradient-brand)' }} />
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-[10%] left-[15%] w-[300px] h-[300px] bg-white/10 rounded-full blur-[80px]" />
        <div className="absolute bottom-[20%] right-[10%] w-[250px] h-[250px] bg-white/15 rounded-full blur-[60px]" />
        <div className="absolute top-[50%] left-[60%] w-[200px] h-[200px] bg-white/8 rounded-full blur-[50px]" />
      </div>

      <div className="absolute inset-0 opacity-[0.03]">
        <div className="dot-pattern w-full h-full" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
      </div>

      <div className="relative z-10 max-w-lg text-white">
        <div className="mb-10 animate-slide-up">
          <Logo size="xl" className="mb-6 [&_*]:!text-white [&_.text-foreground]:!text-white [&_.text-primary]:!text-white/90 [&_.text-muted-foreground]:!text-white/60" />
          <h1 className="text-3xl md:text-4xl font-bold leading-tight mb-3" style={{ fontFamily: 'var(--font-display)' }}>
            The smartest way to engage your audience
          </h1>
          <p className="text-white/70 text-lg leading-relaxed">
            Automate conversations, grow your business, and deliver exceptional customer experiences across every channel.
          </p>
        </div>

        <div className="space-y-4 mb-10">
          {features.map((feature, i) => (
            <div
              key={feature.title}
              className={`flex items-start gap-4 animate-slide-up stagger-${i + 1}`}
            >
              <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-white/15 backdrop-blur-sm flex items-center justify-center">
                <feature.icon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-white text-sm">{feature.title}</h3>
                <p className="text-white/60 text-sm">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="glass-card rounded-xl p-5 !bg-white/10 !border-white/15 animate-slide-up" style={{ animationDelay: '300ms' }}>
          <div className="flex items-center gap-1 mb-3">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star key={s} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            ))}
          </div>
          <p className="text-white/90 text-sm leading-relaxed italic mb-3">
            "Chatter-Box.ai transformed our customer support. We automated 80% of inquiries and our response time dropped from hours to seconds."
          </p>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-xs font-semibold">
              SK
            </div>
            <div>
              <p className="text-white text-sm font-medium">Sarah K.</p>
              <p className="text-white/50 text-xs">Head of Growth, TechStart</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function getInitialMode(): AuthMode {
  const path = window.location.pathname;
  if (path === '/register') return 'register';
  if (path === '/forgot-password') return 'forgot-password';
  if (path === '/reset-password') return 'reset-password';
  return 'login';
}

export default function AuthPage() {
  const [mode, setMode] = useState<AuthMode>(getInitialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [twoFAUserId, setTwoFAUserId] = useState('');
  const [twoFAChallengeToken, setTwoFAChallengeToken] = useState('');
  const [twoFAToken, setTwoFAToken] = useState('');
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: providers } = useQuery<{ google: boolean; microsoft: boolean; apple: boolean }>({
    queryKey: ['/api/auth/providers'],
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requires2fa = params.get('requires2fa');
    if (requires2fa === 'true') {
      const userId = params.get('userId') || '';
      const challenge = params.get('challenge') || '';
      if (userId && challenge) {
        setTwoFAUserId(userId);
        setTwoFAChallengeToken(challenge);
        setTwoFAToken('');
        setMode('2fa');
      }
      window.history.replaceState({}, '', window.location.pathname);
    }
    const error = params.get('error');
    if (error) {
      const errorMessages: Record<string, string> = {
        google_not_configured: 'Google login is not configured yet. Please ask your administrator to set up Google OAuth credentials.',
        google_failed: 'Google login failed. Please try again or use email/password.',
        microsoft_not_configured: 'Microsoft login is not configured yet. Please ask your administrator to set up Microsoft OAuth credentials.',
        microsoft_failed: 'Microsoft login failed. Please try again or use email/password.',
        apple_not_configured: 'Apple login is not configured yet. Please ask your administrator to set up Apple OAuth credentials.',
        apple_failed: 'Apple login failed. Please try again or use email/password.',
      };
      toast({
        title: 'Login Error',
        description: errorMessages[error] || 'An error occurred during login. Please try again.',
        variant: 'destructive',
      });
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [toast]);

  const loginMutation = useMutation({
    mutationFn: async (data: { email: string; password: string }) => {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Login failed');
      }
      return res.json();
    },
    onSuccess: (data) => {
      if (data.requires2FA) {
        setTwoFAUserId(data.userId);
        setTwoFAChallengeToken(data.challengeToken);
        setTwoFAToken('');
        setMode('2fa');
        return;
      }
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      setLocation('/');
    },
    onError: (err: Error) => {
      toast({ title: 'Login failed', description: err.message, variant: 'destructive' });
    },
  });

  const verify2FAMutation = useMutation({
    mutationFn: async (data: { token: string; userId: string; challengeToken: string }) => {
      const res = await fetch('/api/auth/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Verification failed');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      setLocation('/');
    },
    onError: (err: Error) => {
      toast({ title: 'Verification failed', description: err.message, variant: 'destructive' });
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: { email: string; password: string; firstName: string; lastName: string }) => {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Registration failed');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      setLocation('/');
    },
    onError: (err: Error) => {
      toast({ title: 'Registration failed', description: err.message, variant: 'destructive' });
    },
  });

  const forgotPasswordMutation = useMutation({
    mutationFn: async (data: { email: string }) => {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to send reset link');
      }
      return res.json();
    },
    onSuccess: (data) => {
      toast({ title: 'Check your email', description: data.message });
    },
    onError: (err: Error) => {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: async (data: { token: string; password: string }) => {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to reset password');
      }
      return res.json();
    },
    onSuccess: () => {
      toast({ title: 'Password reset', description: 'Your password has been reset. You can now log in.' });
      setMode('login');
      setResetToken('');
      setNewPassword('');
    },
    onError: (err: Error) => {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    },
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ email, password });
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast({ title: 'Error', description: 'Passwords do not match', variant: 'destructive' });
      return;
    }
    registerMutation.mutate({ email, password, firstName, lastName });
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    forgotPasswordMutation.mutate({ email });
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    resetPasswordMutation.mutate({ token: resetToken, password: newPassword });
  };

  const handleSocialLogin = (provider: string) => {
    window.location.href = `/api/auth/${provider}`;
  };

  const modeTitle: Record<AuthMode, string> = {
    login: 'Welcome back',
    register: 'Create your account',
    'forgot-password': 'Reset your password',
    'reset-password': 'Enter new password',
    '2fa': 'Two-factor authentication',
  };

  const modeSubtitle: Record<AuthMode, string> = {
    login: 'Sign in to continue to your dashboard',
    register: 'Get started with Chatter-Box.ai for free',
    'forgot-password': "We'll send you a link to reset it",
    'reset-password': 'Enter your reset code and new password',
    '2fa': 'Enter the code from your authenticator app',
  };

  return (
    <div className="min-h-screen flex" data-testid="auth-page">
      <BrandShowcase />

      <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-10 bg-background relative overflow-hidden">
        <div className="absolute top-[15%] right-[10%] w-[400px] h-[400px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[15%] left-[5%] w-[300px] h-[300px] bg-purple-500/5 rounded-full blur-[100px] pointer-events-none" />

        <div className="w-full max-w-[420px] relative z-10">
          <div className="lg:hidden mb-8 flex justify-center">
            <Logo size="lg" />
          </div>

          <div className="mb-6 animate-slide-up">
            <h2 className="text-2xl font-bold text-foreground" data-testid="text-auth-title">
              {modeTitle[mode]}
            </h2>
            <p className="text-muted-foreground text-sm mt-1" data-testid="text-auth-subtitle">
              {modeSubtitle[mode]}
            </p>
          </div>

          <Card className="animate-scale-in">
            <CardContent className="pt-6 pb-6">
              {mode === 'login' && (
                <>
                  <SocialButtons onSocialLogin={handleSocialLogin} providers={providers} />
                  <Divider />
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-sm font-medium">Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@example.com"
                          className="pl-10"
                          required
                          data-testid="input-email"
                        />
                      </div>
                    </div>
                    <PasswordField
                      id="password"
                      value={password}
                      onChange={setPassword}
                      show={showPassword}
                      onToggle={() => setShowPassword(!showPassword)}
                      label="Password"
                      testId="input-password"
                    />
                    <div className="flex justify-end">
                      <button
                        type="button"
                        className="text-sm text-primary hover:underline font-medium"
                        onClick={() => { setMode('forgot-password'); setEmail(''); }}
                        data-testid="link-forgot-password"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <Button
                      type="submit"
                      className="w-full gradient-btn"
                      disabled={loginMutation.isPending}
                      data-testid="button-login"
                    >
                      {loginMutation.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      ) : null}
                      Sign In
                    </Button>
                  </form>
                  <p className="text-center text-sm text-muted-foreground mt-6">
                    Don't have an account?{' '}
                    <button
                      type="button"
                      className="text-primary font-semibold hover:underline"
                      onClick={() => { setMode('register'); setEmail(''); setPassword(''); }}
                      data-testid="link-register"
                    >
                      Sign up
                    </button>
                  </p>
                </>
              )}

              {mode === 'register' && (
                <>
                  <SocialButtons onSocialLogin={handleSocialLogin} providers={providers} />
                  <Divider />
                  <form onSubmit={handleRegister} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label htmlFor="firstName" className="text-sm font-medium">First name</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input
                            id="firstName"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            placeholder="John"
                            className="pl-10"
                            data-testid="input-first-name"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName" className="text-sm font-medium">Last name</Label>
                        <Input
                          id="lastName"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          placeholder="Doe"
                          data-testid="input-last-name"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="register-email" className="text-sm font-medium">Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="register-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@example.com"
                          className="pl-10"
                          required
                          data-testid="input-register-email"
                        />
                      </div>
                    </div>
                    <PasswordField
                      id="register-password"
                      value={password}
                      onChange={setPassword}
                      show={showPassword}
                      onToggle={() => setShowPassword(!showPassword)}
                      label="Password"
                      placeholder="Min 6 characters"
                      testId="input-register-password"
                    />
                    <PasswordField
                      id="confirm-password"
                      value={confirmPassword}
                      onChange={setConfirmPassword}
                      show={showConfirmPassword}
                      onToggle={() => setShowConfirmPassword(!showConfirmPassword)}
                      label="Confirm password"
                      placeholder="Re-enter your password"
                      testId="input-confirm-password"
                    />
                    <Button
                      type="submit"
                      className="w-full gradient-btn"
                      disabled={registerMutation.isPending}
                      data-testid="button-register"
                    >
                      {registerMutation.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      ) : null}
                      Create Account
                    </Button>
                  </form>
                  <p className="text-center text-sm text-muted-foreground mt-6">
                    Already have an account?{' '}
                    <button
                      type="button"
                      className="text-primary font-semibold hover:underline"
                      onClick={() => { setMode('login'); setEmail(''); setPassword(''); setConfirmPassword(''); }}
                      data-testid="link-sign-in"
                    >
                      Sign in
                    </button>
                  </p>
                </>
              )}

              {mode === 'forgot-password' && (
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setMode('login')}
                      data-testid="button-back-to-login"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </Button>
                    <span className="font-semibold text-foreground">Forgot password</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Enter the email address associated with your account and we'll send you a link to reset your password.
                  </p>
                  <div className="space-y-2">
                    <Label htmlFor="forgot-email" className="text-sm font-medium">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="forgot-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="pl-10"
                        required
                        data-testid="input-forgot-email"
                      />
                    </div>
                  </div>
                  <Button
                    type="submit"
                    className="w-full gradient-btn"
                    disabled={forgotPasswordMutation.isPending}
                    data-testid="button-send-reset"
                  >
                    {forgotPasswordMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    ) : null}
                    Send Reset Link
                  </Button>
                  <p className="text-center text-sm text-muted-foreground mt-4">
                    Have a reset code?{' '}
                    <button
                      type="button"
                      className="text-primary font-semibold hover:underline"
                      onClick={() => setMode('reset-password')}
                      data-testid="link-enter-reset-code"
                    >
                      Enter reset code
                    </button>
                  </p>
                </form>
              )}

              {mode === 'reset-password' && (
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => setMode('forgot-password')}
                      data-testid="button-back-to-forgot"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </Button>
                    <span className="font-semibold text-foreground">Reset password</span>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reset-token" className="text-sm font-medium">Reset code</Label>
                    <Input
                      id="reset-token"
                      value={resetToken}
                      onChange={(e) => setResetToken(e.target.value)}
                      placeholder="Paste your reset code"
                      required
                      data-testid="input-reset-token"
                    />
                  </div>
                  <PasswordField
                    id="new-password"
                    value={newPassword}
                    onChange={setNewPassword}
                    show={showNewPassword}
                    onToggle={() => setShowNewPassword(!showNewPassword)}
                    label="New password"
                    placeholder="Min 6 characters"
                    testId="input-new-password"
                  />
                  <Button
                    type="submit"
                    className="w-full gradient-btn"
                    disabled={resetPasswordMutation.isPending}
                    data-testid="button-reset-password"
                  >
                    {resetPasswordMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    ) : null}
                    Reset Password
                  </Button>
                </form>
              )}

              {mode === '2fa' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => { setMode('login'); setTwoFAToken(''); setTwoFAUserId(''); setTwoFAChallengeToken(''); }}
                      data-testid="button-back-from-2fa"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </Button>
                    <ShieldCheck className="w-5 h-5 text-primary" />
                    <span className="font-semibold text-foreground">Enter verification code</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Open your authenticator app and enter the 6-digit code, or use one of your backup codes.
                  </p>
                  <div className="flex justify-center py-2">
                    <InputOTP maxLength={6} value={twoFAToken} onChange={setTwoFAToken} data-testid="input-2fa-login">
                      <InputOTPGroup>
                        <InputOTPSlot index={0} />
                        <InputOTPSlot index={1} />
                        <InputOTPSlot index={2} />
                        <InputOTPSlot index={3} />
                        <InputOTPSlot index={4} />
                        <InputOTPSlot index={5} />
                      </InputOTPGroup>
                    </InputOTP>
                  </div>
                  <Button
                    className="w-full gradient-btn"
                    onClick={() => verify2FAMutation.mutate({ token: twoFAToken, userId: twoFAUserId, challengeToken: twoFAChallengeToken })}
                    disabled={!twoFAToken || verify2FAMutation.isPending}
                    data-testid="button-verify-2fa-login"
                  >
                    {verify2FAMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    ) : null}
                    Verify
                  </Button>
                  <p className="text-center text-xs text-muted-foreground">
                    You can also enter a backup code instead of the 6-digit code.
                  </p>
                  <div className="space-y-2">
                    <Label htmlFor="backup-code" className="text-xs">Or use a backup code</Label>
                    <Input
                      id="backup-code"
                      value={twoFAToken}
                      onChange={(e) => setTwoFAToken(e.target.value)}
                      placeholder="Enter backup code"
                      data-testid="input-2fa-backup"
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <p className="text-center text-xs text-muted-foreground mt-6" data-testid="text-terms">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}
