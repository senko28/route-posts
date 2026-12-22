import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { signin } from '../api/auth';
import { getErrorMessage, parseValidationErrors } from '../api/client';
import AuthLayout from '../components/AuthLayout';
import { FormField, PasswordInput, ServerErrors, TextInput } from '../components/FormControls';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/authContext';
import { validateLogin } from '../utils/validation';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ email: location.state?.email ?? '', password: '' });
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
    const validation = validateLogin(values);
    setErrors(validation);
    setServerErrors([]);
    if (Object.keys(validation).length) return;

    setSubmitting(true);
    try {
      const res = await signin({ email: values.email.trim(), password: values.password });
      login(res.data.token, res.data.user);
      toast.success(`Welcome back, ${res.data.user.name}!`);
      const from = location.state?.from?.pathname;
      navigate(from && from !== '/login' ? from : '/', { replace: true });
    } catch (error) {
      const message = getErrorMessage(error, 'Login failed.');
      // A password that doesn't meet the API's pattern can never be correct: show a generic message.
      const friendly = /fails to match the required pattern/.test(message) ? ['Incorrect email or password.'] : parseValidationErrors(message);
      setServerErrors(friendly);
      toast.error(friendly[0] ?? message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to see what your friends are sharing."
      footer={
        <>
          Don't have an account?{' '}
          <Link to="/signup" className="font-semibold text-brand-600 hover:underline">
            Create one
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <ServerErrors errors={serverErrors} />
        <FormField label="Email" htmlFor="email" error={errors.email}>
          <TextInput id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={values.email} onChange={handleChange} error={errors.email} disabled={submitting} />
        </FormField>
        <FormField label="Password" htmlFor="password" error={errors.password}>
          <PasswordInput id="password" name="password" autoComplete="current-password" placeholder="••••••••" value={values.password} onChange={handleChange} error={errors.password} disabled={submitting} />
        </FormField>
        <button type="submit" className="btn-primary w-full py-3" disabled={submitting}>
          {submitting && <Spinner className="h-4 w-4" />}
          {submitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>
    </AuthLayout>
  );
}
