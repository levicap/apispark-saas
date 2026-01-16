import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Icon from '../../components/AppIcon';

const features = [
    {
        icon: 'Zap',
        title: 'Lightning Fast Development',
        description: 'Build APIs in minutes with our intuitive visual designer and AI-powered code generation.',
    },
    {
        icon: 'Database',
        title: 'Smart Database Design',
        description: 'Design, visualize, and manage your database schema with drag-and-drop simplicity.',
    },
    {
        icon: 'Code',
        title: 'Auto Code Generation',
        description: 'Generate production-ready code in multiple languages and frameworks instantly.',
    },
    {
        icon: 'Shield',
        title: 'Enterprise Security',
        description: 'Built-in authentication, authorization, and data encryption to keep your APIs secure.',
    },
    {
        icon: 'GitBranch',
        title: 'Version Control',
        description: 'Track changes, manage migrations, and collaborate with your team seamlessly.',
    },
    {
        icon: 'Sparkles',
        title: 'AI Assistant',
        description: 'Get intelligent suggestions and automated solutions powered by advanced AI.',
    },
];

const pricingPlans = [
    {
        id: 'starter',
        name: 'Starter',
        price: '$0',
        period: '/month',
        description: 'Perfect for side projects and learning',
        features: [
            '3 Projects',
            'Basic API Designer',
            'Community Support',
            '1 GB Storage',
            'Public API Hosting',
        ],
        buttonText: 'Get Started',
        buttonVariant: 'outline',
        popular: false,
    },
    {
        id: 'pro',
        name: 'Professional',
        price: '$49',
        period: '/month',
        description: 'For professional developers and teams',
        features: [
            'Unlimited Projects',
            'Advanced AI Assistant',
            'Priority Support',
            '50 GB Storage',
            'Custom Domains',
            'Team Collaboration',
            'Advanced Analytics',
        ],
        buttonText: 'Start Free Trial',
        buttonVariant: 'default',
        popular: true,
    },
    {
        id: 'enterprise',
        name: 'Enterprise',
        price: 'Custom',
        period: '',
        description: 'Tailored for large organizations',
        features: [
            'Everything in Pro',
            'Dedicated Account Manager',
            'SLA Guarantee',
            'On-Premise Deployment',
            'SSO & Advanced Security',
            'Custom Integrations',
            'Training & Onboarding',
        ],
        buttonText: 'Contact Sales',
        buttonVariant: 'outline',
        popular: false,
    },
];

const testimonials = [
    {
        name: 'Sarah Johnson',
        role: 'CTO at TechCorp',
        content: 'APISpark transformed how we build APIs. What used to take weeks now takes days. The AI assistant is incredible!',
        avatar: '👩‍💼',
    },
    {
        name: 'Michael Chen',
        role: 'Lead Developer at StartupXYZ',
        content: 'The visual database designer is a game-changer. Our team can iterate faster and deploy with confidence.',
        avatar: '👨‍💻',
    },
    {
        name: 'Emily Rodriguez',
        role: 'Product Manager at InnovateLabs',
        content: 'APISpark reduced our development costs by 40% while improving code quality. Best investment we made this year.',
        avatar: '👩‍🔬',
    },
];

const LandingPage = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');

    const handleGetStarted = () => {
        navigate('/signup');
    };

    return (
        <div className="min-h-screen bg-background text-foreground font-sans">
            {/* Header/Navigation */}
            <nav className="fixed top-0 left-0 right-0 bg-surface/80 backdrop-blur-md border-b border-border z-300 shadow-elevation-1">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center space-x-2">
                            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                                <Icon name="Zap" className="text-primary-foreground" size={18} />
                            </div>
                            <span className="text-xl font-bold">APISpark</span>
                        </div>
                        <div className="hidden md:flex items-center space-x-8">
                            <a href="#features" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                                Features
                            </a>
                            <a href="#pricing" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                                Pricing
                            </a>
                            <a href="#testimonials" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                                Testimonials
                            </a>
                            <Button variant="ghost" size="sm" onClick={() => navigate('/signin')}>
                                Sign In
                            </Button>
                            <Button size="sm" onClick={handleGetStarted}>
                                Get Started
                            </Button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6 }}
                        >
                            <div className="inline-flex items-center px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                                <Icon name="Sparkles" size={14} className="mr-2" />
                                AI-Powered API Development
                            </div>
                            <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6 leading-tight">
                                Build APIs in
                                <span className="text-primary"> Minutes</span>, Not Months
                            </h1>
                            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                                The all-in-one platform for designing, building, and deploying production-ready APIs. 
                                Powered by AI to accelerate your development workflow.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4 mb-8">
                                <Button size="lg" onClick={handleGetStarted} className="text-base px-8">
                                    Start Building Free
                                    <Icon name="ArrowRight" className="ml-2" size={18} />
                                </Button>
                                <Button size="lg" variant="outline" onClick={() => navigate('/demo')} className="text-base px-8">
                                    <Icon name="Play" className="mr-2" size={18} />
                                    Watch Demo
                                </Button>
                            </div>
                            <div className="flex items-center gap-8 text-sm text-muted-foreground">
                                <div className="flex items-center">
                                    <Icon name="Check" className="text-success mr-2" size={16} />
                                    No credit card required
                                </div>
                                <div className="flex items-center">
                                    <Icon name="Check" className="text-success mr-2" size={16} />
                                    14-day free trial
                                </div>
                            </div>
                        </motion.div>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            className="relative"
                        >
                            <div className="relative rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 p-8 backdrop-blur-sm border border-primary/20 shadow-elevation-3">
                                <div className="aspect-video bg-surface rounded-lg shadow-elevation-2 border border-border overflow-hidden">
                                    <div className="h-full bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
                                        <div className="text-center p-8">
                                            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                                <Icon name="Code" className="text-primary" size={40} />
                                            </div>
                                            <p className="text-muted-foreground text-sm">Visual API Designer</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            {/* Floating elements */}
                            <motion.div
                                animate={{ y: [0, -10, 0] }}
                                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                                className="absolute -top-4 -right-4 bg-success text-success-foreground px-4 py-2 rounded-lg shadow-elevation-2 text-sm font-medium"
                            >
                                ⚡ 10x Faster
                            </motion.div>
                            <motion.div
                                animate={{ y: [0, 10, 0] }}
                                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
                                className="absolute -bottom-4 -left-4 bg-primary text-primary-foreground px-4 py-2 rounded-lg shadow-elevation-2 text-sm font-medium"
                            >
                                🚀 AI-Powered
                            </motion.div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-12 bg-muted/30">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                        {[
                            { value: '50K+', label: 'APIs Created' },
                            { value: '10K+', label: 'Active Users' },
                            { value: '99.9%', label: 'Uptime' },
                            { value: '4.9/5', label: 'User Rating' },
                        ].map((stat, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <div className="text-4xl font-bold text-primary mb-2">{stat.value}</div>
                                <div className="text-sm text-muted-foreground">{stat.label}</div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="py-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-4xl md:text-5xl font-bold mb-4">
                            Everything You Need to Build Amazing APIs
                        </h2>
                        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                            From design to deployment, APISpark provides all the tools you need to create world-class APIs.
                        </p>
                    </motion.div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {features.map((feature, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                                className="group p-6 bg-surface rounded-xl border border-border hover:border-primary/50 hover:shadow-elevation-2 transition-all duration-300"
                            >
                                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                                    <Icon name={feature.icon} className="text-primary" size={24} />
                                </div>
                                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                                <p className="text-muted-foreground">{feature.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Pricing Section */}
            <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-4xl md:text-5xl font-bold mb-4">
                            Simple, Transparent Pricing
                        </h2>
                        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                            Choose the plan that fits your needs. All plans include a 14-day free trial.
                        </p>
                    </motion.div>

                    <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                        {pricingPlans.map((plan, index) => (
                            <motion.div
                                key={plan.id}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                                className={`relative rounded-2xl p-8 bg-surface border-2 transition-all duration-300 ${
                                    plan.popular
                                        ? 'border-primary shadow-elevation-3 transform scale-105'
                                        : 'border-border hover:border-primary/50 hover:shadow-elevation-2'
                                }`}
                            >
                                {plan.popular && (
                                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                                        <span className="bg-primary text-primary-foreground text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wide">
                                            Most Popular
                                        </span>
                                    </div>
                                )}
                                <div className="mb-6">
                                    <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                                    <div className="flex items-baseline mb-2">
                                        <span className="text-5xl font-bold">{plan.price}</span>
                                        <span className="text-muted-foreground ml-2">{plan.period}</span>
                                    </div>
                                    <p className="text-muted-foreground">{plan.description}</p>
                                </div>
                                <ul className="space-y-3 mb-8">
                                    {plan.features.map((feature, i) => (
                                        <li key={i} className="flex items-start">
                                            <Icon name="Check" className="text-success mr-3 mt-0.5 flex-shrink-0" size={18} />
                                            <span className="text-sm">{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                                <Button
                                    variant={plan.buttonVariant}
                                    className="w-full"
                                    size="lg"
                                    onClick={() => navigate(plan.id === 'enterprise' ? '/contact' : '/payment')}
                                >
                                    {plan.buttonText}
                                </Button>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Testimonials Section */}
            <section id="testimonials" className="py-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-4xl md:text-5xl font-bold mb-4">
                            Loved by Developers Worldwide
                        </h2>
                        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                            Join thousands of developers who are building better APIs faster with APISpark.
                        </p>
                    </motion.div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {testimonials.map((testimonial, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                                className="p-6 bg-surface rounded-xl border border-border shadow-elevation-1 hover:shadow-elevation-2 transition-shadow"
                            >
                                <p className="text-muted-foreground mb-6 leading-relaxed">"{testimonial.content}"</p>
                                <div className="flex items-center">
                                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-2xl mr-4">
                                        {testimonial.avatar}
                                    </div>
                                    <div>
                                        <div className="font-semibold">{testimonial.name}</div>
                                        <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary to-primary/80">
                <div className="max-w-4xl mx-auto text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-4xl md:text-5xl font-bold text-primary-foreground mb-6">
                            Ready to Build Your Next API?
                        </h2>
                        <p className="text-xl text-primary-foreground/90 mb-8">
                            Start your 14-day free trial today. No credit card required.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Button
                                size="lg"
                                variant="secondary"
                                onClick={handleGetStarted}
                                className="text-base px-8 bg-white text-primary hover:bg-white/90"
                            >
                                Get Started Free
                                <Icon name="ArrowRight" className="ml-2" size={18} />
                            </Button>
                            <Button
                                size="lg"
                                variant="outline"
                                onClick={() => navigate('/contact')}
                                className="text-base px-8 border-white text-white hover:bg-white/10"
                            >
                                Contact Sales
                            </Button>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-12 px-4 sm:px-6 lg:px-8 bg-surface border-t border-border">
                <div className="max-w-7xl mx-auto">
                    <div className="grid md:grid-cols-4 gap-8 mb-8">
                        <div>
                            <div className="flex items-center space-x-2 mb-4">
                                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                                    <Icon name="Zap" className="text-primary-foreground" size={18} />
                                </div>
                                <span className="text-xl font-bold">APISpark</span>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Building the future of API development, one line of code at a time.
                            </p>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-4">Product</h4>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                <li><a href="#features" className="hover:text-foreground transition-colors">Features</a></li>
                                <li><a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a></li>
                                <li><a href="/docs" className="hover:text-foreground transition-colors">Documentation</a></li>
                                <li><a href="/changelog" className="hover:text-foreground transition-colors">Changelog</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-4">Company</h4>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                <li><a href="/about" className="hover:text-foreground transition-colors">About</a></li>
                                <li><a href="/blog" className="hover:text-foreground transition-colors">Blog</a></li>
                                <li><a href="/careers" className="hover:text-foreground transition-colors">Careers</a></li>
                                <li><a href="/contact" className="hover:text-foreground transition-colors">Contact</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-4">Legal</h4>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                <li><a href="/privacy" className="hover:text-foreground transition-colors">Privacy</a></li>
                                <li><a href="/terms" className="hover:text-foreground transition-colors">Terms</a></li>
                                <li><a href="/security" className="hover:text-foreground transition-colors">Security</a></li>
                            </ul>
                        </div>
                    </div>
                    <div className="pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center text-sm text-muted-foreground">
                        <p>© 2026 APISpark. All rights reserved.</p>
                        <div className="flex gap-6 mt-4 md:mt-0">
                            <a href="https://twitter.com" className="hover:text-foreground transition-colors">Twitter</a>
                            <a href="https://github.com" className="hover:text-foreground transition-colors">GitHub</a>
                            <a href="https://linkedin.com" className="hover:text-foreground transition-colors">LinkedIn</a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
