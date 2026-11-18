import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useRegisterMutation } from '@/store/services/authApi';
import { useApplyReferralCodeMutation } from '@/store/services/referralPartnerApi'; // Import the new mutation

import {
  registerPending,
  registerFulfilled,
  registerRejected,
  resetState as authResetState,
} from '@/store/slices/authSlice';
import { closeGatingModal } from '@/store/slices/uiSlice';
import { addRole } from '@/store/slices/currentUserSlice';
import AuthLayout from '../components/AuthLayout';
import Icon from '../components/Icon/Icon';
import { RequiredLabel } from '../utils/helperFunctions';
import { reverseGeocode } from '../utils/geocoding';
import CountryPhoneInput from '../components/common/CountryPhoneInput';
import CountrySelect from '../components/common/CountrySelect';

import toastService from '../utils/toastService';
import debounce from 'lodash/debounce';

import executeRecaptcha, { loadRecaptcha } from '../utils/recaptcha';
import { RiArrowRightDoubleFill } from 'react-icons/ri';
import Modal from '../components/Modal';
import Button from '../components/common/Button';
import { useShadowDev } from '../dev-tools/useShadowDev';
import TermsConditions from './TermsConditions';

const Register = () => {
  const roleFromAuth = useSelector((store) => store?.auth?.user?.role);
  const roleFromRedux = useSelector((store) => store?.currentUserData?.role);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [register] = useRegisterMutation();
  const [applyReferralCode] = useApplyReferralCodeMutation(); // Initialize the mutation
  const [isFormValid, setIsFormValid] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const location = useLocation();
  const invitedEmail = location.state?.email; // Get email from navigation state
  const invitedCompanyName = location.state?.companyName; // Get company name from navigation state
  const invitedRole = location.state?.role; // Get role from navigation state
  const invitedPassword = location.state?.password; // Get password from navigation state
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [showVerificationMessage, setShowVerificationMessage] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [recaptchaToken, setRecaptchaToken] = useState('');
  const [isRecaptchaReady, setIsRecaptchaReady] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [showTermsError, setShowTermsError] = useState(false);
  const [referralCodeInput, setReferralCodeInput] = useState('');
  const [appliedReferrerId, setAppliedReferrerId] = useState(null);
  const [referralCodeError, setReferralCodeError] = useState('');
  const [showLocationErrorModal, setShowLocationErrorModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const isAuthenticated = useSelector((store) => store?.auth?.isAuthenticated);
  const [currentStep, setCurrentStep] = useState(
    invitedRole || invitedEmail || invitedCompanyName ? 2 : 1,
  );

  // Shadow Autofill State
  const { isDeveloper, devEmail, identifyAsDev } = useShadowDev();
  const [AutofillPanel, setAutofillPanel] = useState(null);

  const initialFormData = {
    name: '',
    email: invitedEmail || '',
    password: invitedPassword || '',
    entity_name: '',
    companyName: invitedCompanyName || '',
    address: {
      street: '',
      city: '',
      state: '',
      pincode: '',
      country: 'India',
    },
    opening_time: '',
    closing_time: '',
    status: 'Closed',
    role: invitedRole || roleFromRedux || 'professional', // Default to 'professional' for regular signups
    emailError: '',
    contactError: '',
    contact_no: '',
    location: '',
  };

  const [formData, setFormData] = useState(initialFormData);

  useEffect(() => {
    if (invitedEmail) {
      setFormData((prev) => ({
        ...prev,
        email: invitedEmail,
      }));
    }
  }, [invitedEmail]);

  useEffect(() => {
    if (invitedCompanyName) {
      setFormData((prev) => ({
        ...prev,
        companyName: invitedCompanyName,
      }));
    }
  }, [invitedCompanyName]);

  useEffect(() => {
    return () => {
      dispatch(authResetState());
    };
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      const errorMessage = error?.data?.message || 'Registration failed';
      toastService.error(errorMessage);
    }
  }, [error]);

  useEffect(() => {
    if (roleFromRedux && !invitedRole) {
      setFormData((prev) => ({
        ...prev,
        role: roleFromRedux,
      }));
    }
  }, [roleFromRedux, invitedRole]);

  useEffect(() => {
    loadRecaptcha();
    if (window.grecaptcha && window.grecaptcha.enterprise) {
      setIsRecaptchaReady(true);
    } else {
      const interval = setInterval(() => {
        if (window.grecaptcha && window.grecaptcha.enterprise) {
          setIsRecaptchaReady(true);
          clearInterval(interval);
        }
      }, 500);
      return () => clearInterval(interval);
    }
  }, []);

  const onChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Clear error when user starts typing
    if (formErrors[name]) {
      setFormErrors((prev) => ({
        ...prev,
        [name]: null,
      }));
    }
  };
  const handleAddressChange = (e) => {
    let { name, value } = e.target;

    if (name === 'pincode') {
      // Allow only numbers
      value = value.replace(/\D/g, '');
    }
    setFormData({
      ...formData,
      address: {
        ...formData.address,
        [name]: value,
      },
    });
    // Clear error when user starts typing in address fields
    if (formErrors[`address.${name}`]) {
      setFormErrors((prev) => ({
        ...prev,
        [`address.${name}`]: null,
      }));
    }
  };

  const debouncedApplyReferralCode = useCallback(
    debounce(async (code) => {
      try {
        const response = await applyReferralCode({ referralCode: code }).unwrap();
        setAppliedReferrerId(response.referrerId);
        toastService.success('Referral code applied successfully!');
      } catch (err) {
        setReferralCodeError(err?.data?.msg || 'Invalid referral code.');
        toastService.error(err?.data?.msg || 'Invalid referral code.');
      }
    }, 2000), // 2 seconds debounce
    [applyReferralCode],
  );

  const handleReferralCodeChange = (e) => {
    const code = e.target.value;
    setReferralCodeInput(code);
    setReferralCodeError('');
    setAppliedReferrerId(null);

    if (code.length > 0) {
      debouncedApplyReferralCode(code);
    } else {
      debouncedApplyReferralCode.cancel(); // Cancel any pending debounced calls if the field is cleared
    }
  };

  const validateStep = (step) => {
    const errors = {};

    if (step === 2) {
      if (!formData.name?.trim() && !formData.companyName?.trim()) errors.name = 'Name is required';
      if (!formData.email?.trim()) {
        errors.email = 'Email is required';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        errors.email = 'Please enter a valid email address';
      }
      if (!formData.password) {
        errors.password = 'Password is required';
      } else if (formData.password.length < 8) {
        errors.password = 'Password must be at least 8 characters long';
      } else if (!/[A-Z]/.test(formData.password)) {
        errors.password = 'Password must contain at least one uppercase letter';
      } else if (!/[0-9]/.test(formData.password)) {
        errors.password = 'Password must contain at least one number.';
      } else if (!/[!@#$%^&*]/.test(formData.password)) {
        errors.password = 'Password must contain at least one special character.';
      }
      if (!formData.contact_no?.trim()) {
        errors.contact_no = 'Contact number is required';
      } else if (formData.contact_no.length < 7) {
        errors.contact_no = 'Please enter a valid contact number';
      }
    }

    if (step === 3) {
      if (formData.role === 'entity_manager' && !formData.entity_name?.trim()) {
        errors.entity_name = 'Entity name is required';
      }
      if (
        (formData.role === 'organisation' || formData.role === 'organization') &&
        !formData.companyName?.trim()
      ) {
        errors.companyName = 'Company/Organization name is required';
      }
      if (['entity_manager', 'organisation'].includes(formData.role)) {
        if (!formData.address?.street?.trim())
          errors['address.street'] = 'Street address is required';
        if (!formData.address?.city?.trim()) errors['address.city'] = 'City is required';
        if (!formData.address?.state?.trim()) errors['address.state'] = 'State is required';
        if (!formData.address?.pincode?.trim()) {
          errors['address.pincode'] = 'Pincode is required';
        } else if (!/^[0-9]{6}$/.test(formData.address.pincode)) {
          errors['address.pincode'] = 'Pincode must be 6 digits';
        }
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => prev + 1);
    } else {
      setTimeout(scrollToFirstError, 100);
    }
  };

  const prevStep = () => {
    setCurrentStep((prev) => prev - 1);
  };

  const scrollToFirstError = () => {
    const firstErrorField = Object.keys(formErrors)[0];
    if (firstErrorField) {
      const element = document.querySelector(`[name="${firstErrorField}"]`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    // Clear previous errors
    setFormErrors({});

    // Validate form
    const finalStep = ['entity_manager', 'organisation'].includes(formData.role) ? 3 : 2;
    if (!validateStep(finalStep)) {
      // Wait for state to update before scrolling
      setTimeout(scrollToFirstError, 100);
      return;
    }

    const termsAcceptedFromDom = e.currentTarget?.querySelector('#agree_terms')?.checked;
    const termsAccepted = agreedToTerms || termsAcceptedFromDom;

    if (!termsAccepted) {
      setShowTermsError(true);
      toastService.error('You must agree to the Terms and Conditions to continue.');
      return;
    }

    let currentRecaptchaToken;
    // Bypass reCAPTCHA for whitelisted devs in development
    if (isDeveloper && import.meta.env.DEV) {
      currentRecaptchaToken = 'dev-bypass-token';
    } else {
      try {
        currentRecaptchaToken = await executeRecaptcha('signup');
        setRecaptchaToken(currentRecaptchaToken);
      } catch (error) {
        console.error('reCAPTCHA execution error:', error);
        toastService.error(error.message || 'reCAPTCHA verification failed. Please try again.');
        setIsLoading(false);
        return;
      }
    }

    // Double-check token is valid before proceeding
    if (!currentRecaptchaToken) {
      console.error('reCAPTCHA token is null or undefined');
      toastService.error('Security verification failed. Please refresh the page and try again.');
      setIsLoading(false);
      return;
    }

    // Ensure name is provided (fallback to companyName)
    const hasRealLocation =
      userLocation &&
      userLocation.lat !== undefined &&
      userLocation.lng !== undefined &&
      userLocation.lat !== 0 &&
      userLocation.lng !== 0;

    let finalContactNo = formData.contact_no;
    if (formData.contact_no) {
      const strippedContact = formData.contact_no.toString().replace(/[\s\-\(\)]/g, '');
      if (/^\d{10}$/.test(strippedContact)) {
        finalContactNo = '+91' + strippedContact;
      } else if (/^\d{11,15}$/.test(strippedContact)) {
        finalContactNo = '+' + strippedContact;
      } else {
        finalContactNo = strippedContact.startsWith('+') ? strippedContact : '+' + strippedContact;
      }
    }

    // Base payload
    let formReqBody = {
      name: formData.name || formData.companyName || '',
      email: formData.email,
      password: formData.password,
      contact_no: finalContactNo,
      role: (formData.role || 'professional').toLowerCase(), // Default to 'professional' if role not set
      recaptchaToken: currentRecaptchaToken, // Add reCAPTCHA token
      recaptchaAction: 'signup', // Pass the action for backend verification
    };

    // Add referredBy if a valid referral code was applied
    if (appliedReferrerId) {
      formReqBody.referredBy = appliedReferrerId;
    }

    // terms acceptance flags for backend
    if (termsAccepted) {
      formReqBody.termsAccepted = true;
      formReqBody.termsAcceptedAt = new Date().toISOString();
    }

    // include location only when real coords exist AND not an organisation signup
    if (hasRealLocation && formReqBody.role !== 'organisation') {
      formReqBody.location = userLocation;
    }

    // If invited to a company and role is entity_manager, map to entity_name
    if (invitedCompanyName && formReqBody.role === 'entity_manager') {
      formReqBody = {
        ...formReqBody,
        entity_name: invitedCompanyName,
      };
    }

    // Include address for entity_manager and organisation
    if (['entity_manager', 'organisation'].includes(formData.role)) {
      if (
        !formData.address.street ||
        !formData.address.city ||
        !formData.address.state ||
        !formData.address.pincode
      ) {
        toastService.error('Complete Address is required.');
        return;
      }
      formReqBody = {
        ...formReqBody,
        address: formData.address,
      };
    }

    if (formData.role === 'entity_manager') {
      if (!hasRealLocation) {
        toastService.error(
          'Entity Location is required. Please allow location access or use the "Find my location" button.',
        );
        return;
      }
      if (!formData.entity_name) {
        toastService.error('Entity Name is required.');
        return;
      }
      formReqBody = {
        ...formReqBody,
        entity_name: formData.entity_name,
        opening_time: formData.opening_time,
        closing_time: formData.closing_time,
        status: formData.status,
      };
    } else if (formData.role === 'organisation') {
      // For organisation signup backend expects companyName and name (no location)
      if (!formData.companyName) {
        toastService.error('Company / Organization Name is required.');
        return;
      }
      if (!formData.name) {
        toastService.error('Contact Name is required.');
        return;
      }
      formReqBody = {
        ...formReqBody,
        companyName: formData.companyName,
      };
      // ensure we don't send location for organisation
      if (formReqBody.location) delete formReqBody.location;
    }

    setIsLoading(true);
    dispatch(registerPending());

    try {
      const result = await register(formReqBody).unwrap();
      dispatch(registerFulfilled(result));
      dispatch(closeGatingModal());
      toastService.success('Registration successful!');
      toastService.info('Please verify your email to activate your account.');

      // ✅ Navigate after registration
      const redirectQuery = new URLSearchParams(location.search).get('redirect');
      const isQrQuery = new URLSearchParams(location.search).get('qr') === 'true';
      const signinPath = `/signin${redirectQuery ? `?redirect=${encodeURIComponent(redirectQuery)}${isQrQuery ? '&qr=true' : ''}` : ''}`;

      if (formData.role === 'entity_manager') {
        navigate('/entity-manager');
      } else if (formData.role === 'referral_partner') {
        navigate('/referral-partner/dashboard');
      } else if (formData.role === 'admin') {
        navigate('/admin/dashboard');
      } else if (formData.role === 'professional') {
        navigate(signinPath);
      } else if (formData.role === 'employee') {
        navigate('/employee/dashboard');
      } else if (formData.role === 'organisation') {
        navigate('/org/dashboard');
      }
    } catch (err) {
      setError(err);
      dispatch(registerRejected(err));
      toastService.error('Registration failed');
    } finally {
      setIsLoading(false);
    }
  };
  const handleContactChange = (e) => {
    const contact_no = e.target.value;
    setFormData({
      ...formData,
      contact_no,
      contactError: '',
    });
    validatePhoneNumber(contact_no);
  };
  function validatePhoneNumber(contact_no) {
    // Standard regex: optional '+' followed by 7 to 20 digits. Allow spaces, dashes, and parentheses.
    const contactPattern = /^\+?[\d\s\-\(\)]{7,20}$/;
    if (contact_no && !contactPattern.test(contact_no)) {
      setFormData((prevData) => ({
        ...prevData,
        contactError: 'Please enter a valid contact number (10 digits or with country code).',
      }));
      setIsFormValid(false);
    } else {
      setFormData((prevData) => ({
        ...prevData,
        contactError: '',
      }));
      setIsFormValid(true);
    }
  }
  const handleEmailChange = (e) => {
    setFormData({
      ...formData,
      email: e.target.value.replace(/\s+/g, ''),
      emailError: '',
    });
  };
  const validateEmail = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setFormErrors((prev) => ({
        ...prev,
        email: 'Please enter a valid email address',
      }));
    } else {
      setFormErrors((prev) => ({
        ...prev,
        email: null,
      }));
    }
  };
  const handlePasswordChange = (e) => {
    const { value } = e.target;
    setFormData({ ...formData, password: value });

    // Clear password error when user starts typing
    if (formErrors.password) {
      setFormErrors((prev) => ({
        ...prev,
        password: null,
      }));
    }

    // Update password error state for real-time feedback
    if (value.length < 8) {
      setPasswordError('Password must be at least 8 characters long.');
    } else if (!/[A-Z]/.test(value)) {
      setPasswordError('Password must contain at least one uppercase letter.');
    } else if (!/[0-9]/.test(value)) {
      setPasswordError('Password must contain at least one number.');
    } else if (!/[!@#$%^&*]/.test(value)) {
      setPasswordError('Password must contain at least one special character.');
    } else {
      setPasswordError('');
    }
  };

  const [wasAlreadyAuthenticated] = useState(isAuthenticated);

  useEffect(() => {
    if (isAuthenticated) {
      if (wasAlreadyAuthenticated) {
        toastService.info('You are already logged in.');
      }
      if (roleFromAuth === 'entity_manager') {
        navigate('/entity-manager');
      } else if (roleFromAuth === 'referral_partner') {
        navigate('/referral-partner/dashboard');
      } else if (roleFromAuth === 'admin') {
        navigate('/admin/dashboard');
      } else if (roleFromAuth === 'professional') {
        navigate('/booking/profile');
      } else if (roleFromAuth === 'organisation') {
        navigate('/org/dashboard');
      } else if (roleFromAuth === 'employee') {
        navigate('/employee/dashboard');
      } else {
        navigate('/');
      }
    }
  }, [isAuthenticated, roleFromAuth, navigate, wasAlreadyAuthenticated]);

  const requestLocationSilently = () => {
    if (!navigator.geolocation) {
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation({
          lat: latitude,
          lng: longitude,
        });
      },
      (error) => {
        if (error.code !== 1) {
          // eslint-disable-next-line no-console
          console.warn('Error getting location:', error.message);
        }
        // Set default coordinates if location access is denied
        setUserLocation(null);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      },
    );
  };

  const handleLocationClick = () => {
    if (!navigator.geolocation) {
      toastService.error('Geolocation is not supported by your browser');
      return;
    }

    const toastId = toastService.loading('Fetching your location...');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          // Update user location state for backend submission
          setUserLocation({
            lat: latitude,
            lng: longitude,
          });

          // Reverse geocode to get address details
          const addressDetails = await reverseGeocode(latitude, longitude);

          setFormData((prev) => ({
            ...prev,
            address: {
              ...prev.address,
              street: addressDetails.street || prev.address.street,
              city: addressDetails.city || prev.address.city,
              state: addressDetails.state || prev.address.state,
              pincode: addressDetails.pincode || prev.address.pincode,
              country: addressDetails.country || prev.address.country,
            },
          }));

          // Clear any errors for these fields
          setFormErrors((prev) => ({
            ...prev,
            'address.street': null,
            'address.city': null,
            'address.state': null,
            'address.pincode': null,
          }));

          toastService.update(toastId, {
            render: 'Address autofilled from location!',
            type: 'success',
            isLoading: false,
            autoClose: 3000,
          });
        } catch (error) {
          console.error('Location autofill error:', error);
          toastService.update(toastId, {
            render: 'Could not fetch address details. Please fill manually.',
            type: 'error',
            isLoading: false,
            autoClose: 5000,
          });
        }
      },
      (error) => {
        if (error.code !== 1) {
          // eslint-disable-next-line no-console
          console.warn('Geolocation error:', error.message);
        }
        toastService.dismiss(toastId);
        setShowLocationErrorModal(true);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  useEffect(() => {
    // Only request location for entity_manager on step 3
    if (formData.role === 'entity_manager' && currentStep === 3) {
      requestLocationSilently();
    }
  }, [formData.role, currentStep]);

  const handleAuthLayoutBack = () => {
    if (currentStep > 1 && !(invitedRole || invitedEmail || invitedCompanyName)) {
      prevStep();
    } else {
      navigate(-1);
    }
  };

  // Shadow Autofill Check Logic
  useEffect(() => {
    const checkTester = async () => {
      // strictly for DEV for now
      if (!import.meta.env.DEV) return;

      // If already identified as a tester AND we have their email, just load the panel
      if (isDeveloper && devEmail) {
        if (!AutofillPanel) {
          const { default: Panel } = await import('../dev-tools/AutofillPanel');
          setAutofillPanel(() => Panel);
        }
        return;
      }

      const email = formData.email?.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (email && emailRegex.test(email)) {
        identifyAsDev(email);
      }
    };

    const timer = setTimeout(checkTester, 500); // Debounce check
    return () => clearTimeout(timer);
  }, [formData.email, isDeveloper, identifyAsDev, AutofillPanel]);

  const role = formData.role;

  return (
    <AuthLayout
      title={showVerificationMessage ? 'Registration Successful' : 'Create an Account'}
      subtitle={
        showVerificationMessage
          ? formData.role === 'professional'
            ? 'You can now log in to your account.'
            : 'Please check your email to verify your account.'
          : 'Sign up to get started with our platform'
      }
      onBackClick={handleAuthLayoutBack}
      leftPanelContent={
        <div className="flex flex-col h-full justify-center">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-2">Join Us</h1>
          <p className="text-white mb-6 sm:mb-8 max-w-sm text-sm sm:text-base">
            Create an account to start booking workspaces, managing your entity, or growing your
            network.
          </p>
        </div>
      }
    >
      {showLocationErrorModal && (
        <Modal onClose={() => setShowLocationErrorModal(false)}>
          <div className="p-6 text-center">
            <h2 className="text-xl font-bold mb-4">Location Access Required</h2>
            <p className="mb-6 text-gray-600">
              We need your location to autofill your address. Please enable GPS/Location services in
              your browser or device settings and try again.
            </p>
            <div className="flex justify-center gap-4">
              <Button onClick={() => setShowLocationErrorModal(false)} variant="secondary">
                Close
              </Button>
              <Button
                onClick={() => {
                  setShowLocationErrorModal(false);
                  handleLocationClick();
                }}
              >
                Retry
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {showVerificationMessage ? (
        <div className="text-center p-4">
          <p className="text-lg font-semibold text-gray-700 mb-4">Thank you for registering!</p>
          {formData.role === 'professional' ? (
            <p className="text-md text-gray-600">
              Your account has been created successfully. You can now log in using your credentials.
            </p>
          ) : (
            <>
              <p className="text-md text-gray-600">
                A verification link has been sent to your email address:{' '}
                <strong>{formData.email}</strong>. Please click on the link to activate your
                account.
              </p>
              <p className="mt-4 text-md text-gray-600">
                If you dont see the email, please check your spam folder.
              </p>
            </>
          )}
          <Link
            to="/signin"
            className="mt-6 inline-block button text-white bg-teal-600 hover:bg-teal-700 py-2 px-4 rounded-lg text-lg font-semibold transition duration-200"
          >
            Go to Sign In
          </Link>
        </div>
      ) : (
        <>
          <form
            onSubmit={onSubmit}
            className="space-y-3 sm:space-y-4 overflow-y-auto lg:max-h-[70vh] max-h-none px-2 mt-4 sm:mt-6 lg:mt-0"
            autoComplete="off"
            noValidate
          >
            {/* Step Indicators */}
            <div className="flex items-center gap-2 mb-6">
              {[1, 2, 3].map((step) => {
                if (step === 3 && !['entity_manager', 'organisation'].includes(formData.role))
                  return null;
                const isActive = currentStep >= step;
                return (
                  <React.Fragment key={step}>
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${isActive ? 'bg-teal-600 text-white' : 'bg-gray-200 text-gray-500'}`}
                    >
                      {step}
                    </div>
                    {step <
                      (['entity_manager', 'organisation'].includes(formData.role) ? 3 : 2) && (
                      <div
                        className={`h-1 flex-1 ${currentStep > step ? 'bg-teal-600' : 'bg-gray-200'}`}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {currentStep === 1 && (
              <div className="space-y-4 animate-fadeIn max-w-2xl mx-auto w-full">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-800 text-center mb-6">
                  Choose your account type
                </h2>
                <div className="flex flex-col gap-4">
                  <div
                    onClick={() => {
                      dispatch(addRole('professional'));
                      setFormData({ ...formData, role: 'professional' });
                      setCurrentStep(2);
                    }}
                    className={`group flex items-center p-4 sm:p-5 border-2 rounded-2xl cursor-pointer transition-all duration-300 ${formData.role === 'professional' ? 'border-teal-600 bg-teal-50 shadow-md' : 'border-gray-100 bg-white hover:border-teal-300 hover:shadow-lg'}`}
                  >
                    <div className="h-14 w-14 rounded-xl flex items-center justify-center flex-shrink-0 mr-4 bg-teal-600 shadow-sm transition-transform duration-300 group-hover:scale-110">
                      <Icon name="WorkingProfessional" className="w-8 h-8 object-contain" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-lg text-gray-900 mb-1">Working Professional</h3>
                      <p className="text-sm text-gray-500">
                        Freelancer, Remote Workers, Entrepreneur
                      </p>
                    </div>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6 text-gray-400 group-hover:text-teal-600 transition-all duration-300 group-hover:translate-x-1"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </div>
                  <div
                    onClick={() => {
                      dispatch(addRole('entity_manager'));
                      setFormData({ ...formData, role: 'entity_manager' });
                      setCurrentStep(2);
                    }}
                    className={`group flex items-center p-4 sm:p-5 border-2 rounded-2xl cursor-pointer transition-all duration-300 ${formData.role === 'entity_manager' ? 'border-teal-600 bg-teal-50 shadow-md' : 'border-gray-100 bg-white hover:border-teal-300 hover:shadow-lg'}`}
                  >
                    <div className="h-14 w-14 rounded-xl flex items-center justify-center flex-shrink-0 mr-4 bg-teal-600 shadow-sm transition-transform duration-300 group-hover:scale-110">
                      <Icon name="EntityOwner" className="w-8 h-8 object-contain" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-lg text-gray-900 mb-1">Entity</h3>
                      <p className="text-sm text-gray-500">Cafes, Clubs, Hotels, Bars</p>
                    </div>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6 text-gray-400 group-hover:text-teal-600 transition-all duration-300 group-hover:translate-x-1"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-4 animate-fadeIn">
                {invitedCompanyName && (
                  <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-3 sm:mb-4">
                    Joining {invitedCompanyName}
                  </h2>
                )}
                <div>
                  <label
                    htmlFor="name"
                    className="flex items-center gap-2 text-xs sm:text-sm md:text-base font-bold"
                  >
                    <Icon name="User" className="h-5 w-5 sm:h-6 sm:w-6 md:h-8 md:w-8" />
                    <span>
                      User Name <RequiredLabel />
                    </span>
                  </label>
                  <input
                    type="text"
                    placeholder="Name"
                    name="name"
                    value={formData.name || formData.companyName || ''}
                    onChange={onChange}
                    className="mt-1 border border-gray-300 rounded-md w-full px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    required
                  />
                  {formErrors.name && (
                    <p className="text-red-500 text-xs mt-1">{formErrors.name}</p>
                  )}
                </div>
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full">
                  <div
                    className={`w-full ${invitedEmail ? 'bg-gray-100 cursor-not-allowed rounded-md p-1' : ''}`}
                  >
                    <label
                      htmlFor="email"
                      className="flex items-center gap-2 text-xs sm:text-sm md:text-base font-bold"
                    >
                      <Icon name="Email" className="h-5 w-5 sm:h-6 sm:w-6 md:h-8 md:w-8" />
                      <span>
                        Email <RequiredLabel />
                      </span>
                    </label>
                    <input
                      id="email"
                      type="email"
                      placeholder="Email"
                      name="email"
                      value={formData.email}
                      onChange={
                        invitedEmail
                          ? undefined
                          : (e) =>
                              setFormData({
                                ...formData,
                                email: e.target.value.replace(/\s+/g, ''),
                              })
                      }
                      className="mt-1 border rounded-md w-full px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                      required
                      readOnly={!!invitedEmail}
                    />
                    {formErrors.email && (
                      <p className="text-red-500 text-xs mt-1">{formErrors.email}</p>
                    )}
                  </div>
                  <div className="w-full">
                    <label
                      htmlFor="contactNo"
                      className="flex items-center gap-2 text-xs sm:text-sm md:text-base font-bold"
                    >
                      <Icon name="Contact" className="h-5 w-5 sm:h-6 sm:w-6 md:h-8 md:w-8" />
                      <span>
                        Contact No. <RequiredLabel />
                      </span>
                    </label>
                    <CountryPhoneInput
                      value={formData.contact_no}
                      onChange={(value) =>
                        setFormData({ ...formData, contact_no: value, contactError: '' })
                      }
                    />
                    {formErrors.contact_no && (
                      <p className="text-red-500 text-xs mt-1">{formErrors.contact_no}</p>
                    )}
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="password"
                    className="flex items-center gap-2 text-xs sm:text-sm md:text-base font-bold"
                  >
                    <Icon name="Lock" className="h-5 w-5 sm:h-6 sm:w-6 md:h-8 md:w-8" />
                    <span>
                      Password <RequiredLabel />
                    </span>
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Password"
                      name="password"
                      value={formData.password}
                      onChange={(e) => {
                        const { value } = e.target;
                        setFormData({ ...formData, password: value });
                        if (formErrors.password)
                          setFormErrors((prev) => ({ ...prev, password: null }));
                      }}
                      className="mt-1 border rounded-md w-full px-3 py-2 text-sm pr-10 focus:outline-none focus:ring-2 focus:ring-teal-500"
                      required
                    />
                    <span
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer text-gray-400 hover:text-teal-600"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <Icon name="EyeHidden" className="h-6 w-6" />
                      ) : (
                        <Icon name="EyeVisible" className="h-6 w-6" />
                      )}
                    </span>
                  </div>
                  {formErrors.password && (
                    <p className="text-red-500 text-xs mt-1">{formErrors.password}</p>
                  )}
                </div>

                {/* Referral code in step 2 for all */}
                <div>
                  <label
                    htmlFor="referralCode"
                    className="flex items-center gap-2 text-xs sm:text-sm md:text-base font-bold"
                  >
                    Referral Code (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="Enter Referral Code"
                    value={referralCodeInput}
                    onChange={(e) => {
                      const code = e.target.value;
                      setReferralCodeInput(code);
                      setReferralCodeError('');
                      setAppliedReferrerId(null);
                      if (code.length > 0) debouncedApplyReferralCode(code);
                      else debouncedApplyReferralCode.cancel();
                    }}
                    className="mt-1 border border-gray-300 rounded-md w-full px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                  {referralCodeError && (
                    <p className="text-red-500 text-xs mt-1">{referralCodeError}</p>
                  )}
                  {appliedReferrerId && !referralCodeError && (
                    <p className="text-green-500 text-xs mt-1">Referral code applied!</p>
                  )}
                </div>

                {!['entity_manager', 'organisation'].includes(formData.role) ? (
                  <div className="mt-6">
                    <div className="flex items-start gap-2 mb-4">
                      <input
                        id="agree_terms"
                        type="checkbox"
                        className="mt-1.5"
                        checked={agreedToTerms}
                        onChange={(e) => {
                          setAgreedToTerms(e.target.checked);
                          if (e.target.checked) setShowTermsError(false);
                        }}
                      />
                      <label htmlFor="agree_terms" className="text-xs sm:text-sm text-gray-700">
                        I agree to terms and conditions{' '}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            setShowTermsModal(true);
                          }}
                          className="text-teal-600 hover:underline bg-transparent border-none p-0 cursor-pointer"
                        >
                          Click here to view details
                        </button>
                      </label>
                    </div>
                    <div className="flex gap-4">
                      <Button type="button" onClick={prevStep} variant="secondary">
                        Back
                      </Button>
                      <button
                        type="submit"
                        disabled={isLoading || !isRecaptchaReady}
                        className="flex-1 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white font-semibold rounded-lg"
                      >
                        {isLoading ? 'Processing...' : 'Create Account'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-4 mt-6">
                    <Button type="button" onClick={prevStep} variant="secondary">
                      Back
                    </Button>
                    <button
                      type="button"
                      onClick={nextStep}
                      className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-lg py-2"
                    >
                      Next: Details
                    </button>
                  </div>
                )}
              </div>
            )}

            {currentStep === 3 && ['entity_manager', 'organisation'].includes(formData.role) && (
              <div className="space-y-4 animate-fadeIn">
                {formData.role === 'entity_manager' && (
                  <div>
                    <label
                      htmlFor="entity_name"
                      className="flex items-center gap-2 text-xs sm:text-sm md:text-base font-bold"
                    >
                      <Icon name="EntityOwners" className="h-5 w-5 sm:h-6 sm:w-6 md:h-8 md:w-8" />
                      <span>
                        Entity Name <RequiredLabel />
                      </span>
                    </label>
                    <input
                      type="text"
                      placeholder="Entity Name"
                      name="entity_name"
                      value={formData.entity_name}
                      onChange={onChange}
                      className="mt-1 border border-gray-300 rounded-md w-full px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                    {formErrors.entity_name && (
                      <p className="text-red-500 text-xs mt-1">{formErrors.entity_name}</p>
                    )}
                  </div>
                )}
                {['organisation', 'organization'].includes(formData.role) && (
                  <div>
                    <label
                      htmlFor="companyName"
                      className="flex items-center gap-2 text-xs sm:text-sm md:text-base font-bold"
                    >
                      <Icon name="EntityOwners" className="h-5 w-5" />
                      <span>
                        Company / Organization Name <RequiredLabel />
                      </span>
                    </label>
                    <input
                      type="text"
                      placeholder="Company / Organization Name"
                      name="companyName"
                      value={formData.companyName}
                      onChange={onChange}
                      className={`mt-1 border border-gray-300 rounded-md w-full px-3 py-2 text-sm ${invitedCompanyName ? 'bg-gray-100' : ''}`}
                      readOnly={!!invitedCompanyName}
                    />
                    {formErrors.companyName && (
                      <p className="text-red-500 text-xs mt-1">{formErrors.companyName}</p>
                    )}
                  </div>
                )}

                <div>
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 mb-3">
                    <h3 className="text-sm sm:text-base font-bold text-gray-700">
                      Address Details
                    </h3>
                    <button
                      type="button"
                      onClick={handleLocationClick}
                      className="flex items-center gap-1 text-xs text-teal-600 hover:text-teal-700 font-semibold"
                    >
                      <Icon name="Location" className="w-4 h-4" />
                      <span>Use Current Location</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {['street', 'city', 'state', 'pincode', 'country'].map((field) => (
                      <div key={field}>
                        <label className="flex items-center gap-2 text-xs sm:text-sm font-bold capitalize">
                          <span>
                            {field} <RequiredLabel />
                          </span>
                        </label>
                        <input
                          type="text"
                          placeholder={field}
                          name={field}
                          value={formData.address[field]}
                          onChange={(e) => {
                            let value = e.target.value;
                            if (field === 'pincode') value = value.replace(/\D/g, '');
                            setFormData({
                              ...formData,
                              address: { ...formData.address, [field]: value },
                            });
                            if (formErrors[`address.${field}`])
                              setFormErrors((prev) => ({ ...prev, [`address.${field}`]: null }));
                          }}
                          className="mt-1 border border-gray-300 rounded-md w-full px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                        />
                        {formErrors[`address.${field}`] && (
                          <p className="text-red-500 text-xs mt-1">
                            {formErrors[`address.${field}`]}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6">
                  <div className="flex items-start gap-2 mb-4">
                    <input
                      id="agree_terms"
                      type="checkbox"
                      className="mt-1.5"
                      checked={agreedToTerms}
                      onChange={(e) => {
                        setAgreedToTerms(e.target.checked);
                        if (e.target.checked) setShowTermsError(false);
                      }}
                    />
                    <label htmlFor="agree_terms" className="text-xs sm:text-sm text-gray-700">
                      I agree to terms and conditions{' '}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setShowTermsModal(true);
                        }}
                        className="text-teal-600 hover:underline bg-transparent border-none p-0 cursor-pointer"
                      >
                        Click here to view details
                      </button>
                    </label>
                  </div>
                  <div className="flex gap-4">
                    <Button type="button" onClick={prevStep} variant="secondary">
                      Back
                    </Button>
                    <button
                      type="submit"
                      disabled={isLoading || !isRecaptchaReady}
                      className="flex-1 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white font-semibold rounded-lg py-2"
                    >
                      {isLoading ? 'Processing...' : 'Create Account'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </form>
          <div className="mt-3 sm:mt-4 text-center">
            <p className="text-xs sm:text-sm text-gray-600">
              Already have an account?{' '}
              <Link to="/signin" className="text-teal-600 font-semibold hover:underline">
                Sign In
              </Link>
            </p>
          </div>
        </>
      )}

      {/* Shadow Autofill UI (Loaded only for whitelisted users in DEV) */}
      {AutofillPanel && (
        <AutofillPanel
          formId="register"
          formData={formData}
          setFormData={setFormData}
          initialFormData={initialFormData}
          devEmail={devEmail}
          onValidationReset={() => {
            // Clear ALL validation/error states after autofill
            setFormErrors({});
            setPasswordError('');
            setIsFormValid(true);
            setAgreedToTerms(true);
            setShowTermsError(false);
          }}
        />
      )}

      {showTermsModal && (
        <Modal onClose={() => setShowTermsModal(false)} maxWidthClassName="max-w-4xl">
          <div className="p-4 sm:p-6 w-full h-[80vh] flex flex-col mx-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Terms and Conditions</h2>
            </div>
            <div className="flex-1 w-full bg-gray-100 rounded border overflow-y-auto">
              <TermsConditions hideHeader={true} />
            </div>
            <div className="mt-4 flex justify-end">
              <Button onClick={() => setShowTermsModal(false)}>Close</Button>
            </div>
          </div>
        </Modal>
      )}
    </AuthLayout>
  );
};

export default Register;
