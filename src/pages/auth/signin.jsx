import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Icon from '../../components/AppIcon';
import { Checkbox } from '../../components/ui/Checkbox';

const SignInPage = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        rememberMe: false,
    });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validateForm = () => {
        const newErrors = {};
        
        if (!formData.email) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email';
        }
        
        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) return;
        
        setLoading(true);
        
        // Simulate API call
        setTimeout(() => {
            setLoading(false);
            // TODO: Implement actual authentication logic
            navigate('/dashboard');
        }, 1500);
    };

    const handleSocialLogin = (provider) => {
        // TODO: Implement social login
        console.log(`Login with ${provider}`);
    };

    return (
        <div className="min-h-screen bg-background text-foreground font-sans flex">
            {/* Left Side - Form */}
            <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="w-full max-w-md"
                >
                    {/* Logo */}
                    <div className="mb-8">
                        <Link to="/" className="inline-flex items-center space-x-2 group">
                            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                                <Icon name="Zap" className="text-primary-foreground" size={20} />
                            </div>
                            <span className="text-2xl font-bold group-hover:text-primary transition-colors">APISpark</span>
                        </Link>
                    </div>

                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold mb-2">Welcome back</h1>
                        <p className="text-muted-foreground">
                            Sign in to your account to continue
                        </p>
                    </div>

                    {/* Social Login Buttons */}
                    <div className="space-y-3 mb-6">
                        <Button
                            variant="outline"
                            className="w-full justify-center"
                            size="lg"
                            onClick={() => handleSocialLogin('google')}
                        >
                            <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                            </svg>
                            Continue with Google
                        </Button>
                        <Button
                            variant="outline"
                            className="w-full justify-center"
                            size="lg"
                            onClick={() => handleSocialLogin('github')}
                        >
                            <Icon name="Github" className="mr-3" size={20} />
                            Continue with GitHub
                        </Button>
                    </div>

                    {/* Divider */}
                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-border"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-4 bg-background text-muted-foreground">Or continue with email</span>
                        </div>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium mb-2">
                                Email address
                            </label>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="you@example.com"
                                className={errors.email ? 'border-error' : ''}
                            />
                            {errors.email && (
                                <p className="mt-1 text-sm text-error flex items-center">
                                    <Icon name="AlertCircle" size={14} className="mr-1" />
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-sm font-medium mb-2">
                                Password
                            </label>
                            <Input
                                id="password"
                                name="password"
                                type="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="••••••••"
                                className={errors.password ? 'border-error' : ''}
                            />
                            {errors.password && (
                                <p className="mt-1 text-sm text-error flex items-center">
                                    <Icon name="AlertCircle" size={14} className="mr-1" />
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center">
                                <Checkbox
                                    id="rememberMe"
                                    name="rememberMe"
                                    checked={formData.rememberMe}
                                    onCheckedChange={(checked) => 
                                        setFormData(prev => ({ ...prev, rememberMe: checked }))
                                    }
                                />
                                <label htmlFor="rememberMe" className="ml-2 text-sm text-muted-foreground cursor-pointer">
                                    Remember me
                                </label>
                            </div>
                            <Link 
                                to="/forgot-password" 
                                className="text-sm font-medium text-primary hover:text-primary/80 transition-colors"
                            >
                                Forgot password?
                            </Link>
                        </div>

                        <Button
                            type="submit"
                            className="w-full"
                            size="lg"
                            loading={loading}
                            disabled={loading}
                        >
                            {loading ? 'Signing in...' : 'Sign in'}
                        </Button>
                    </form>

                    {/* Sign up link */}
                    <p className="mt-6 text-center text-sm text-muted-foreground">
                        Don't have an account?{' '}
                        <Link to="/signup" className="font-medium text-primary hover:text-primary/80 transition-colors">
                            Sign up for free
                        </Link>
                    </p>

                    {/* Terms */}
                    <p className="mt-8 text-xs text-center text-muted-foreground">
                        By signing in, you agree to our{' '}
                        <Link to="/terms" className="underline hover:text-foreground transition-colors">
                            Terms of Service
                        </Link>{' '}
                        and{' '}
                        <Link to="/privacy" className="underline hover:text-foreground transition-colors">
                            Privacy Policy
                        </Link>
                    </p>
                </motion.div>
            </div>

            {/* Right Side - Illustration */}
            <div className="hidden lg:flex flex-1 bg-gradient-to-br from-primary to-primary/80 items-center justify-center p-12 relative overflow-hidden">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="relative z-10 text-primary-foreground max-w-lg"
                >
                    <div className="mb-8">
                        <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/20 backdrop-blur-sm text-sm font-medium mb-6">
                            <Icon name="Sparkles" size={16} className="mr-2" />
                            AI-Powered Platform
                        </div>
                        <h2 className="text-4xl font-bold mb-4 leading-tight">
                            Build APIs 10x Faster with AI
                        </h2>
                        <p className="text-lg text-primary-foreground/90 leading-relaxed">
                            Join thousands of developers who are revolutionizing API development with APISpark's intelligent tools and automation.
                        </p>
                    </div>

                    {/* Feature highlights */}
                    <div className="space-y-4">
                        {[
                            { icon: 'Zap', text: 'Lightning-fast development workflow' },
                            { icon: 'Shield', text: 'Enterprise-grade security built-in' },
                            { icon: 'Users', text: 'Collaborative team environment' },
                        ].map((feature, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.4 + index * 0.1 }}
                                className="flex items-center space-x-3 text-primary-foreground/90"
                            >
                                <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center flex-shrink-0">
                                    <Icon name={feature.icon} size={16} />
                                </div>
                                <span>{feature.text}</span>
                            </motion.div>
                        ))}
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-6 mt-12 pt-8 border-t border-white/20">
                        <div>
                            <div className="text-3xl font-bold mb-1">50K+</div>
                            <div className="text-sm text-primary-foreground/80">APIs Created</div>
                        </div>
                        <div>
                            <div className="text-3xl font-bold mb-1">10K+</div>
                            <div className="text-sm text-primary-foreground/80">Active Users</div>
                        </div>
                        <div>
                            <div className="text-3xl font-bold mb-1">99.9%</div>
                            <div className="text-sm text-primary-foreground/80">Uptime</div>
                        </div>
                    </div>
                </motion.div>

                {/* Background decorations */}
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-10 left-10 w-32 h-32 bg-white rounded-full blur-3xl"></div>
                    <div className="absolute bottom-10 right-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-white rounded-full blur-3xl"></div>
                </div>
            </div>
        </div>
    );
};

export default SignInPage;
