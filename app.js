class LinkedInPoster {
    constructor() {
        this.isConnected = false;
        this.whatsappEnabled = false;
        this.generatedPost = '';
        this.userInfo = null;
        this.selectedDomain = '';
        this.selectedSubdomain = '';
        
        // Domain-Subdomain mapping
        this.domainSubdomains = {
            finance: [
                { value: 'investment', label: 'Investment' },
                { value: 'wealth-management', label: 'Wealth Management' },
                { value: 'portfolio-analysis', label: 'Portfolio Analysis' },
                { value: 'financial-planning', label: 'Financial Planning' },
                { value: 'risk-management', label: 'Risk Management' },
                { value: 'cryptocurrency', label: 'Cryptocurrency' },
                { value: 'banking', label: 'Banking' },
                { value: 'insurance', label: 'Insurance' },
                { value: 'fintech', label: 'FinTech' }
            ],
            technology: [
                { value: 'artificial-intelligence', label: 'Artificial Intelligence' },
                { value: 'machine-learning', label: 'Machine Learning' },
                { value: 'web-development', label: 'Web Development' },
                { value: 'mobile-apps', label: 'Mobile Apps' },
                { value: 'cybersecurity', label: 'Cybersecurity' },
                { value: 'cloud-computing', label: 'Cloud Computing' },
                { value: 'data-science', label: 'Data Science' },
                { value: 'blockchain', label: 'Blockchain' },
                { value: 'iot', label: 'Internet of Things' }
            ],
            education: [
                { value: 'online-learning', label: 'Online Learning' },
                { value: 'skill-development', label: 'Skill Development' },
                { value: 'professional-training', label: 'Professional Training' },
                { value: 'certification', label: 'Certification' },
                { value: 'e-learning', label: 'E-Learning' },
                { value: 'corporate-training', label: 'Corporate Training' },
                { value: 'higher-education', label: 'Higher Education' },
                { value: 'vocational-training', label: 'Vocational Training' },
                { value: 'educational-technology', label: 'Educational Technology' }
            ],
            business: [
                { value: 'entrepreneurship', label: 'Entrepreneurship' },
                { value: 'startup', label: 'Startup' },
                { value: 'leadership', label: 'Leadership' },
                { value: 'management', label: 'Management' },
                { value: 'business-strategy', label: 'Business Strategy' },
                { value: 'operations', label: 'Operations' },
                { value: 'human-resources', label: 'Human Resources' },
                { value: 'sales', label: 'Sales' },
                { value: 'consulting', label: 'Consulting' }
            ],
            marketing: [
                { value: 'digital-marketing', label: 'Digital Marketing' },
                { value: 'social-media', label: 'Social Media Marketing' },
                { value: 'content-marketing', label: 'Content Marketing' },
                { value: 'seo', label: 'SEO' },
                { value: 'email-marketing', label: 'Email Marketing' },
                { value: 'brand-management', label: 'Brand Management' },
                { value: 'influencer-marketing', label: 'Influencer Marketing' },
                { value: 'ppc-advertising', label: 'PPC Advertising' },
                { value: 'analytics', label: 'Marketing Analytics' }
            ],
            healthcare: [
                { value: 'medical-technology', label: 'Medical Technology' },
                { value: 'telemedicine', label: 'Telemedicine' },
                { value: 'healthcare-management', label: 'Healthcare Management' },
                { value: 'pharmaceuticals', label: 'Pharmaceuticals' },
                { value: 'medical-research', label: 'Medical Research' },
                { value: 'public-health', label: 'Public Health' },
                { value: 'healthcare-innovation', label: 'Healthcare Innovation' },
                { value: 'mental-health', label: 'Mental Health' },
                { value: 'medical-devices', label: 'Medical Devices' }
            ]
        };
        
        this.initializeElements();
        this.attachEventListeners();
        this.checkUserStatus();
    }
    
    initializeElements() {
        this.elements = {
            connectBtn: document.getElementById('connectBtn'),
            userStatus: document.getElementById('userStatus'),
            phoneNumber: document.getElementById('phoneNumber'),
            whatsappToggle: document.getElementById('whatsappToggle'),
            domainSelect: document.getElementById('domainSelect'),
            subdomainSection: document.getElementById('subdomainSection'),
            subdomainSelect: document.getElementById('subdomainSelect'),
            postPrompt: document.getElementById('postPrompt'),
            generateBtn: document.getElementById('generateBtn'),
            generateBtnText: document.getElementById('generateBtnText'),
            postPreview: document.getElementById('postPreview'),
            postContent: document.getElementById('postContent'),
            actionButtons: document.getElementById('actionButtons'),
            publishBtn: document.getElementById('publishBtn'),
            regenerateBtn: document.getElementById('regenerateBtn'),
            successMessage: document.getElementById('successMessage'),
            viewPostBtn: document.getElementById('viewPostBtn'),
            toast: document.getElementById('toast'),
            toastMessage: document.getElementById('toastMessage')
        };
    }
    
    attachEventListeners() {
        // Connect LinkedIn button
        this.elements.connectBtn.addEventListener('click', async () => {
            if (this.isConnected) {
                this.disconnect();
                return;
            }
            
            try {
                // Test configuration first
                console.log('Testing LinkedIn configuration...');
                const configResponse = await fetch('/api/test-config');
                const config = await configResponse.json();
                console.log('LinkedIn config:', config);
                
                if (!config.hasClientId || !config.hasClientSecret) {
                    this.showToast('LinkedIn app not configured. Check your .env file.', 'error');
                    return;
                }
                
                console.log('Redirecting to LinkedIn OAuth...');
                this.showToast('Redirecting to LinkedIn...', 'info');
                
                // Redirect to LinkedIn OAuth
                window.location.href = '/auth/linkedin';
            } catch (error) {
                console.error('LinkedIn connection error:', error);
                this.showToast('Error connecting to LinkedIn. Check console for details.', 'error');
            }
        });
        
        // WhatsApp toggle
        this.elements.whatsappToggle.addEventListener('click', () => {
            this.toggleWhatsApp();
        });
        
        // Domain selection
        this.elements.domainSelect.addEventListener('change', (e) => {
            this.handleDomainChange(e.target.value);
        });
        
        // Subdomain selection
        this.elements.subdomainSelect.addEventListener('change', (e) => {
            this.handleSubdomainChange(e.target.value);
        });
        
        // Generate post button
        this.elements.generateBtn.addEventListener('click', () => {
            this.generatePost();
        });
        
        // Publish button
        this.elements.publishBtn.addEventListener('click', () => {
            this.publishPost();
        });
        
        // Regenerate button
        this.elements.regenerateBtn.addEventListener('click', () => {
            this.generatePost();
        });
        
        // Phone number validation
        this.elements.phoneNumber.addEventListener('input', (e) => {
            let value = e.target.value.replace(/[^\d+]/g, '');
            if (value && !value.startsWith('+')) {
                value = '+' + value;
            }
            e.target.value = value;
        });
    }
    
    async checkUserStatus() {
        try {
            const response = await fetch('/api/user');
            const data = await response.json();
            
            if (data.success) {
                this.isConnected = true;
                this.userInfo = data.user;
                this.updateConnectionStatus();
            }
            
            // Check URL parameters for connection success
            const urlParams = new URLSearchParams(window.location.search);
            if (urlParams.get('connected') === 'true') {
                this.showToast('Successfully connected to LinkedIn! 🎉', 'success');
                window.history.replaceState({}, document.title, '/');
            }
        } catch (error) {
            console.error('Error checking user status:', error);
        }
    }
    
    updateConnectionStatus() {
        if (this.isConnected && this.userInfo) {
            this.elements.userStatus.innerHTML = `
                <div class="w-4 h-4 bg-green-500 rounded-full mr-3"></div>
                <span>Connected as ${this.userInfo.name}</span>
            `;
            this.elements.connectBtn.innerHTML = `
                <i class="fas fa-sign-out-alt mr-2"></i>
                Disconnect
            `;
            this.elements.connectBtn.onclick = () => this.disconnect();
        } else {
            this.elements.userStatus.innerHTML = `
                <div class="w-4 h-4 bg-red-500 rounded-full mr-3"></div>
                <span>Not Connected</span>
            `;
            this.elements.connectBtn.innerHTML = `
                <i class="fab fa-linkedin mr-2"></i>
                Connect LinkedIn
            `;
        }
    }
    
    async disconnect() {
        try {
            const response = await fetch('/api/logout', { method: 'POST' });
            const data = await response.json();
            
            if (data.success) {
                this.isConnected = false;
                this.userInfo = null;
                this.updateConnectionStatus();
                this.showToast('Disconnected from LinkedIn', 'info');
                this.resetForm();
            }
        } catch (error) {
            console.error('Error disconnecting:', error);
            this.showToast('Error disconnecting', 'error');
        }
    }
    
    toggleWhatsApp() {
        this.whatsappEnabled = !this.whatsappEnabled;
        this.elements.whatsappToggle.classList.toggle('active', this.whatsappEnabled);
        
        const status = this.whatsappEnabled ? 'enabled' : 'disabled';
        this.showToast(`WhatsApp notifications ${status}`, 'info');
    }
    
    handleDomainChange(domain) {
        this.selectedDomain = domain;
        
        if (!domain) {
            this.elements.subdomainSection.style.display = 'none';
            this.selectedSubdomain = '';
            return;
        }
        
        // Show subdomain section
        this.elements.subdomainSection.style.display = 'block';
        
        // Clear previous options
        this.elements.subdomainSelect.innerHTML = '<option value="">Select subdomain</option>';
        
        // Populate subdomains for selected domain
        if (this.domainSubdomains[domain]) {
            this.domainSubdomains[domain].forEach(subdomain => {
                const option = document.createElement('option');
                option.value = subdomain.value;
                option.textContent = subdomain.label;
                this.elements.subdomainSelect.appendChild(option);
            });
        }
        
        // Reset subdomain selection
        this.selectedSubdomain = '';
    }
    
    handleSubdomainChange(subdomain) {
        // Store selected subdomain for use in post generation
        this.selectedSubdomain = subdomain;
    }

    async generatePost() {
        if (!this.isConnected) {
            this.showToast('Please connect your LinkedIn account first', 'error');
            return;
        }

        const prompt = this.elements.postPrompt.value.trim();
        const phoneNumber = this.elements.phoneNumber.value.trim();
        const domain = this.elements.domainSelect.value;
        const subdomain = this.elements.subdomainSelect.value;
        
        if (!prompt) {
            this.showToast('Please enter what you want to post about', 'error');
            return;
        }

        if (this.whatsappEnabled && !phoneNumber) {
            this.showToast('Please enter your phone number for WhatsApp notifications', 'error');
            return;
        }
        
        this.setGenerateButtonLoading(true);
        
        try {
            // Send to N8N workflow for generation and posting
            const response = await fetch('/api/generate-post', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    prompt: prompt,
                    phoneNumber: phoneNumber,
                    whatsappNotify: this.whatsappEnabled,
                    domain: domain,
                    subdomain: subdomain
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                // Show success message directly - no preview needed
                this.showSuccessMessage(data.postUrl);
                this.showToast('Post generated and published via N8N! 🎉', 'success');
                
                if (this.whatsappEnabled) {
                    this.showToast('WhatsApp notification will be sent shortly! 📱', 'info');
                }

                // Clear the form
                this.resetForm();
            } else {
                throw new Error(data.error || 'Failed to generate and publish post');
            }
        } catch (error) {
            console.error('Error with N8N workflow:', error);
            this.showToast('Error processing via N8N workflow. Please try again.', 'error');
        } finally {
            this.setGenerateButtonLoading(false);
        }
    }
    
    // Post preview is no longer needed - posts go directly through N8N
    showPostPreview() {
        // This method is kept for backward compatibility but not used
        console.log('Post preview disabled - posts go directly through N8N workflow');
    }
    
    async publishPost() {
        if (!this.isConnected) {
            this.showToast('Please connect your LinkedIn account first', 'error');
            return;
        }
        
        if (!this.generatedPost) {
            this.showToast('Please generate a post first', 'error');
            return;
        }
        
        const phoneNumber = this.elements.phoneNumber.value.trim();
        
        if (this.whatsappEnabled && !phoneNumber) {
            this.showToast('Please enter your phone number for WhatsApp notifications', 'error');
            return;
        }
        
        this.setPublishButtonLoading(true);
        
        try {
            const response = await fetch('/api/post-to-linkedin', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    content: this.generatedPost,
                    phoneNumber: phoneNumber,
                    whatsappNotify: this.whatsappEnabled
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.showSuccessMessage(data.postUrl);
                this.showToast('Post published successfully! 🎉', 'success');
                
                if (this.whatsappEnabled) {
                    this.showToast('WhatsApp notification sent! 📱', 'info');
                }
            } else {
                throw new Error(data.error || 'Failed to publish post');
            }
        } catch (error) {
            console.error('Error publishing post:', error);
            this.showToast('Error publishing post. Please try again.', 'error');
        } finally {
            this.setPublishButtonLoading(false);
        }
    }
    
    showSuccessMessage(postUrl) {
        if (postUrl) {
            this.elements.viewPostBtn.href = postUrl;
        }
        this.elements.successMessage.classList.remove('hidden');
        this.elements.postPreview.classList.add('hidden');
        this.elements.actionButtons.classList.add('hidden');
        
        // Scroll to success message
        this.elements.successMessage.scrollIntoView({ behavior: 'smooth' });
    }
    
    setGenerateButtonLoading(loading) {
        if (loading) {
            this.elements.generateBtn.disabled = true;
            this.elements.generateBtnText.innerHTML = `
                <i class="fas fa-spinner fa-spin mr-2"></i>
                Generating...
            `;
        } else {
            this.elements.generateBtn.disabled = false;
            this.elements.generateBtnText.innerHTML = `
                <i class="fas fa-robot mr-2"></i>
                Generate Post
            `;
        }
    }
    
    setPublishButtonLoading(loading) {
        if (loading) {
            this.elements.publishBtn.disabled = true;
            this.elements.publishBtn.innerHTML = `
                <i class="fas fa-spinner fa-spin mr-2"></i>
                Publishing...
            `;
        } else {
            this.elements.publishBtn.disabled = false;
            this.elements.publishBtn.innerHTML = `
                <i class="fas fa-share mr-2"></i>
                Publish to LinkedIn
            `;
        }
    }
    
    resetForm() {
        this.elements.postPrompt.value = '';
        this.elements.phoneNumber.value = '';
        this.elements.postPreview.classList.add('hidden');
        this.elements.actionButtons.classList.add('hidden');
        this.elements.successMessage.classList.add('hidden');
        this.generatedPost = '';
        
        // Reset WhatsApp toggle
        this.whatsappEnabled = false;
        this.elements.whatsappToggle.classList.remove('active');
    }
    
    showToast(message, type = 'info') {
        const colors = {
            success: 'bg-green-600',
            error: 'bg-red-600',
            info: 'bg-blue-600',
            warning: 'bg-yellow-600'
        };
        
        this.elements.toast.className = `fixed top-4 right-4 ${colors[type]} text-white px-6 py-3 rounded-lg shadow-lg transform transition-transform duration-300 z-50`;
        this.elements.toastMessage.textContent = message;
        
        // Show toast
        this.elements.toast.style.transform = 'translateX(0)';
        
        // Hide after 3 seconds
        setTimeout(() => {
            this.elements.toast.style.transform = 'translateX(100%)';
        }, 3000);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new LinkedInPoster();
});