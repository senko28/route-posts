import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { signup } from '../api/auth';
import { getErrorMessage, parseValidationErrors } from '../api/client';
import AuthLayout from '../components/AuthLayout';
import { FormField, PasswordInput, ServerErrors, TextInput } from '../components/FormControls';
import Spinner from '../components/Spinner';
import { PASSWORD_HINT, validateSignup } from '../utils/validation';

const INITIAL = { name: '', username: '', email: '', dateOfBirth: '', gender: '', password: '', rePassword: '' };
const today = new Date().toISOString().split('T')[0];

export default function Signup() {
  const navigate = useNavigate();
  const [values, setValues] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [serverErrors, setServerErrors] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validation = validateSignup(values);
    setErrors(validation);
    setServerErrors([]);
    if (Object.keys(validation).length) return;

    const payload = {
      name: values.name.trim(),
      email: values.email.trim(),
      dateOfBirth: values.dateOfBirth,
      gender: values.gender,
      password: values.password,
      rePassword: values.rePassword,
    };
    if (values.username.trim()) payload.username = values.username.trim();

    setSubmitting(true);
    try {
      await signup(payload);
      toast.success('Account created! Please log in.');
      navigate('/login', { replace: true, state: { email: payload.email } });
    } catch (error) {
      const messages = parseValidationErrors(getErrorMessage(error, 'Sign up failed.'));
      setServerErrors(messages);
      toast.error(messages.length > 1 ? 'Please fix the highlighted errors.' : messages[0]);
    } finally {
      setSubmitting(false);
    }
  };

  const field = (name) => ({ id: name, name, value: values[name], onChange: handleChange, error: errors[name], disabled: submitting });

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join the community and start sharing."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <ServerErrors errors={serverErrors} />

        <FormField label="Full name" htmlFor="name" error={errors.name}>
          <TextInput {...field('name')} autoComplete="name" placeholder="Jane Doe" />
        </FormField>

        <FormField label="Username (optional)" htmlFor="username" error={errors.username}>
          <TextInput {...field('username')} autoComplete="username" placeholder="jane_doe" />
        </FormField>

        <FormField label="Email" htmlFor="email" error={errors.email}>
          <TextInput {...field('email')} type="email" autoComplete="email" placeholder="you@example.com" />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Date of birth" htmlFor="dateOfBirth" error={errors.dateOfBirth}>
            <TextInput {...field('dateOfBirth')} type="date" max={today} />
          </FormField>
          <FormField label="Gender" htmlFor="gender" error={errors.gender}>
            <select
              id="gender"
              name="gender"
              value={values.gender}
              onChange={handleChange}
              disabled={submitting}
              aria-invalid={Boolean(errors.gender)}
              className={`input ${errors.gender ? 'input-error' : ''}`}
            >
              <option value="">Select…</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </FormField>
        </div>

        <FormField label="Password" htmlFor="password" error={errors.password} hint={PASSWORD_HINT}>
          <PasswordInput {...field('password')} autoComplete="new-password" placeholder="••••••••" />
        </FormField>

        <FormField label="Confirm password" htmlFor="rePassword" error={errors.rePassword}>
          <PasswordInput {...field('rePassword')} autoComplete="new-password" placeholder="••••••••" />
        </FormField>

        <button type="submit" className="btn-primary w-full py-3" disabled={submitting}>
          {submitting && <Spinner className="h-4 w-4" />}
          {submitting ? 'Creating account…' : 'Sign up'}
        </button>
      </form>
    </AuthLayout>
  );
}
