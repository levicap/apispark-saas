import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '../../components/ui/Header';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Icon from '../../components/AppIcon';
import { useNavigate } from 'react-router-dom';

const plans = [
    {
        id: 'starter',
        name: 'Starter',
        price: '$0',
        period: '/month',
        description: 'Perfect for side projects',
        features: ['3 Projects', 'Basic API Designer', 'Community Support', '1 GB Storage'],
        popular: false,
        icon: 'Rocket',
    },
    {
        id: 'pro',
        name: 'Professional',
        price: '$49',
        period: '/month',
        description: 'For professional developers',
        features: ['Unlimited Projects', 'Advanced AI Assistant', 'Priority Support', '50 GB Storage', 'Custom Domains', 'Team Collaboration'],
        popular: true,
        icon: 'Zap',
    },
    {
        id: 'enterprise',
        name: 'Enterprise',
        price: 'Custom',
        period: '',
        description: 'Tailored for organizations',
        features: ['Everything in Pro', 'Dedicated Account Manager', 'SLA Guarantee', 'On-Premise Deployment', 'SSO & Advanced Security'],
        popular: false,
        icon: 'Building',
    },
];

const PaymentPage = () => {
    const [currentStep, setCurrentStep] = useState(1);
    const [selectedPlan, setSelectedPlan] = useState('pro');
    const [billingCycle, setBillingCycle] = useState('monthly');
    const navigate = useNavigate();

    const nextStep = () => setCurrentStep((prev) => prev + 1);
    const prevStep = () => setCurrentStep((prev) => prev - 1);

    const renderStep1 = () => (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="w-full"
        >
            <div className="text-center mb-12">
                <h1 className="text-4xl font-bold tracking-tight sm:text-5xl mb-4">
                    Choose the perfect plan
                </h1>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                    Unlock the full potential of APIForge with our flexible pricing options.
                </p>
            </div>

            {/* Billing Toggle */}
            <div className="flex justify-center mb-12">
                <div className="bg-muted p-1 rounded-lg inline-flex">
                    <button
                        onClick={() => setBillingCycle('monthly')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${billingCycle === 'monthly'
                                ? 'bg-surface shadow-sm text-foreground'
                                : 'text-muted-foreground hover:text-foreground'
                            }`}
                    >
                        Monthly
                    </button>
                    <button
                        onClick={() => setBillingCycle('yearly')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${billingCycle === 'yearly'
                                ? 'bg-surface shadow-sm text-foreground'
                                : 'text-muted-foreground hover:text-foreground'
                            }`}
                    >
                        Yearly <span className="text-xs text-success ml-1 font-normal">(Save 20%)</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                {plans.map((plan) => (
                    <motion.div
                        key={plan.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        whileHover={{ scale: 1.02 }}
                        transition={{ duration: 0.3 }}
                        onClick={() => setSelectedPlan(plan.id)}
                        className={`relative rounded-2xl p-8 cursor-pointer transition-all duration-300 border-2 ${selectedPlan === plan.id
                                ? 'border-primary bg-surface shadow-elevation-3 ring-4 ring-primary/20'
                                : 'border-border bg-surface/50 hover:border-primary/50 hover:shadow-elevation-2'
                            }`}
                    >
                        {plan.popular && (
                            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                                <span className="bg-gradient-to-r from-primary to-accent text-primary-foreground text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wide shadow-elevation-2">
                                    ⭐ Most Popular
                                </span>
                            </div>
                        )}
                        
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h3 className="text-2xl font-bold mb-1">{plan.name}</h3>
                                <p className="text-sm text-muted-foreground">{plan.description}</p>
                            </div>
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                                selectedPlan === plan.id ? 'bg-primary/10' : 'bg-muted'
                            }`}>
                                <Icon name={plan.icon} className={selectedPlan === plan.id ? 'text-primary' : 'text-muted-foreground'} size={24} />
                            </div>
                        </div>
                        
                        <div className="mb-6">
                            <div className="flex items-baseline">
                                <span className="text-5xl font-bold tracking-tight">{plan.price}</span>
                                {plan.period && <span className="text-muted-foreground ml-2 text-lg">{plan.period}</span>}
                            </div>
                            {billingCycle === 'yearly' && plan.price !== 'Custom' && (
                                <p className="text-sm text-success mt-1 font-medium">Save 20% with yearly billing</p>
                            )}
                        </div>
                        
                        <ul className="space-y-3 mb-8">
                            {plan.features.map((feature, i) => (
                                <motion.li 
                                    key={i} 
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="flex items-start text-sm"
                                >
                                    <Icon name="CheckCircle2" className="text-success mr-3 mt-0.5 flex-shrink-0" size={18} />
                                    <span>{feature}</span>
                                </motion.li>
                            ))}
                        </ul>
                        
                        <Button
                            variant={selectedPlan === plan.id ? 'default' : 'outline'}
                            className="w-full group"
                            size="lg"
                        >
                            {selectedPlan === plan.id ? (
                                <>
                                    <Icon name="Check" className="mr-2" size={16} />
                                    Selected
                                </>
                            ) : (
                                <>
                                    Select Plan
                                    <Icon name="ArrowRight" className="ml-2 group-hover:translate-x-1 transition-transform" size={16} />
                                </>
                            )}
                        </Button>
                    </motion.div>
                ))}
            </div>

            <div className="flex justify-end">
                <Button 
                    size="lg" 
                    onClick={nextStep} 
                    className="px-10 group"
                    iconName="ArrowRight"
                    iconPosition="right"
                >
                    Continue to Payment
                </Button>
            </div>
        </motion.div>
    );

    const renderStep2 = () => (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="max-w-4xl mx-auto"
        >
            <div className="mb-8">
                <Button variant="ghost" onClick={prevStep} className="hover:translate-x-[-4px] transition-transform">
                    <Icon name="ArrowLeft" className="mr-2" size={16} /> Back to Plans
                </Button>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Payment Form */}
                <div className="lg:col-span-2">
                    <div className="bg-surface rounded-2xl shadow-elevation-2 border border-border p-8">
                        <h2 className="text-2xl font-bold mb-6 flex items-center">
                            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mr-3">
                                <Icon name="CreditCard" className="text-primary" size={20} />
                            </div>
                            Payment Details
                        </h2>
                        
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium mb-2">Cardholder Name</label>
                                <Input placeholder="John Doe" size="lg" />
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium mb-2">Card Number</label>
                                <div className="relative">
                                    <Input placeholder="1234 5678 9012 3456" size="lg" className="pr-12" />
                                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex space-x-1">
                                        <div className="w-8 h-6 bg-gradient-to-r from-blue-600 to-blue-400 rounded opacity-70"></div>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Expiry Date</label>
                                    <Input placeholder="MM / YY" size="lg" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">CVC</label>
                                    <Input placeholder="123" size="lg" maxLength={3} />
                                </div>
                            </div>

                            <div className="pt-4 border-t border-border">
                                <h3 className="font-medium mb-4">Billing Address</h3>
                                <div className="space-y-4">
                                    <Input placeholder="Country" size="lg" />
                                    <Input placeholder="ZIP / Postal Code" size="lg" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Order Summary Sidebar */}
                <div className="lg:col-span-1">
                    <div className="bg-muted/50 rounded-2xl p-6 border border-border sticky top-4">
                        <h3 className="font-semibold text-lg mb-4">Order Summary</h3>
                        
                        <div className="space-y-4 mb-6">
                            <div className="flex items-start space-x-3">
                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                                    'bg-primary/10'
                                }`}>
                                    <Icon name={plans.find(p => p.id === selectedPlan)?.icon || 'Package'} className="text-primary" size={20} />
                                </div>
                                <div className="flex-1">
                                    <p className="font-medium">{plans.find(p => p.id === selectedPlan)?.name} Plan</p>
                                    <p className="text-sm text-muted-foreground capitalize">{billingCycle} billing</p>
                                </div>
                            </div>
                            
                            <div className="space-y-2 pt-4 border-t border-border">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Subtotal</span>
                                    <span className="font-medium">{plans.find(p => p.id === selectedPlan)?.price}</span>
                                </div>
                                {billingCycle === 'yearly' && plans.find(p => p.id === selectedPlan)?.price !== 'Custom' && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-success">Yearly discount (20%)</span>
                                        <span className="text-success font-medium">-$118</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Tax</span>
                                    <span className="font-medium">$0</span>
                                </div>
                            </div>
                            
                            <div className="border-t border-border pt-4 flex justify-between text-lg font-bold">
                                <span>Total</span>
                                <span className="text-primary">{plans.find(p => p.id === selectedPlan)?.price}</span>
                            </div>
                        </div>
                        
                        <Button className="w-full mb-4" size="lg" onClick={nextStep}>
                            <Icon name="Lock" className="mr-2" size={16} />
                            Pay Securely
                        </Button>
                        
                        <div className="space-y-2">
                            <p className="text-xs text-center text-muted-foreground flex items-center justify-center">
                                <Icon name="Shield" size={14} className="mr-1.5" />
                                256-bit SSL encrypted payment
                            </p>
                            <p className="text-xs text-center text-muted-foreground">
                                14-day money-back guarantee
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );

    const renderStep3 = () => (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-lg mx-auto text-center pt-12"
        >
            <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="w-24 h-24 bg-gradient-to-br from-success to-accent rounded-full flex items-center justify-center mx-auto mb-6 shadow-elevation-3"
            >
                <Icon name="CheckCircle2" className="text-white" size={48} />
            </motion.div>
            
            <motion.h2 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-4xl font-bold mb-4"
            >
                Welcome to APISpark! 🎉
            </motion.h2>
            
            <motion.p 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-lg text-muted-foreground mb-8"
            >
                Your subscription to the <span className="font-semibold text-foreground">{plans.find(p => p.id === selectedPlan)?.name}</span> plan is now active. 
                Let's start building amazing APIs!
            </motion.p>
            
            <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-muted/50 rounded-xl p-6 mb-8 border border-border"
            >
                <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                        <Icon name="Package" className="mx-auto mb-2 text-primary" size={24} />
                        <p className="text-sm font-medium">Free Trial</p>
                        <p className="text-xs text-muted-foreground">14 days</p>
                    </div>
                    <div>
                        <Icon name="Users" className="mx-auto mb-2 text-accent" size={24} />
                        <p className="text-sm font-medium">Team Ready</p>
                        <p className="text-xs text-muted-foreground">Invite members</p>
                    </div>
                    <div>
                        <Icon name="Headphones" className="mx-auto mb-2 text-success" size={24} />
                        <p className="text-sm font-medium">Support</p>
                        <p className="text-xs text-muted-foreground">24/7 available</p>
                    </div>
                </div>
            </motion.div>
            
            <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="space-y-3"
            >
                <Button size="lg" className="w-full group" onClick={() => navigate('/dashboard')}>
                    <Icon name="Rocket" className="mr-2 group-hover:translate-y-[-2px] transition-transform" size={18} />
                    Go to Dashboard
                </Button>
                <Button variant="outline" size="lg" className="w-full" onClick={() => navigate('/api-designer')}>
                    Start Building
                    <Icon name="ArrowRight" className="ml-2" size={18} />
                </Button>
            </motion.div>
            
            <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="mt-8 text-sm text-muted-foreground"
            >
                Need help getting started? Check out our{' '}
                <a href="/docs" className="text-primary hover:underline">documentation</a> or{' '}
                <a href="/support" className="text-primary hover:underline">contact support</a>.
            </motion.p>
        </motion.div>
    );

    return (
        <div className="min-h-screen bg-background text-foreground font-sans">
            <Header />

            <main className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                {/* Progress Steps */}
                <div className="max-w-2xl mx-auto mb-12">
                    <div className="flex items-center justify-between relative">
                        <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-full h-1 bg-muted -z-10" />
                        <div
                            className="absolute left-0 top-1/2 transform -translate-y-1/2 h-1 bg-primary transition-all duration-500 -z-10"
                            style={{ width: `${((currentStep - 1) / 2) * 100}%` }}
                        />

                        {[1, 2, 3].map((step) => (
                            <div key={step} className="flex flex-col items-center bg-background px-2">
                                <div
                                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors duration-300 ${step <= currentStep ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                                        }`}
                                >
                                    {step < currentStep ? <Icon name="Check" size={14} /> : step}
                                </div>
                                <span className={`text-xs mt-2 font-medium ${step <= currentStep ? 'text-foreground' : 'text-muted-foreground'}`}>
                                    {step === 1 ? 'Select Plan' : step === 2 ? 'Payment' : 'Confirmation'}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <AnimatePresence mode="wait">
                    {currentStep === 1 && renderStep1()}
                    {currentStep === 2 && renderStep2()}
                    {currentStep === 3 && renderStep3()}
                </AnimatePresence>
            </main>
        </div>
    );
};

export default PaymentPage;
