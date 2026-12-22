import { useState } from 'react';
import toast from 'react-hot-toast';
import { changePassword } from '../api/auth';
import { getErrorMessage, parseValidationErrors } from '../api/client';
import { useAuth } from '../context/authContext';
import { PASSWORD_HINT, validateChangePassword } from '../utils/validation';
import { FormField, PasswordInput, ServerErrors } from './FormControls';
import Spinner from './Spinner';
import { LockIcon } from './icons';

const INITIAL = { password: '', newPassword: '', confirmPassword: '' };

export default function ChangePasswordForm() {
  const { updateToken } = useAuth();
  const [values, setValues] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [serverErrors, setServerErrors] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setSuccess(false);
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validation = validateChangePassword(values);
    setErrors(validation);
    setServerErrors([]);
    if (Object.keys(validation).length) return;

    setSubmitting(true);
    try {
      const res = await changePassword({ password: values.password, newPassword: values.newPassword });
      // The API revokes the old token and returns a fresh one — keep the user signed in with it.
      if (res.data?.token) updateToken(res.data.token);
      setValues(INITIAL);
      setSuccess(true);
      toast.success('Password changed successfully.');
    } catch (error) {
      const status = error.response?.status;
      const message = getErrorMessage(error, 'Could not change the password.');
      const messages = status === 401 && /incorrect/i.test(message) ? ['Current password is incorrect.'] : parseValidationErrors(message);
      setServerErrors(messages);
      toast.error(messages[0] ?? message);
    } finally {
      setSubmitting(false);
    }
  };

  const field = (name) => ({ id: name, name, value: values[name], onChange: handleChange, error: errors[name], disabled: submitting });

  return (
    <section className="card p-5 sm:p-6">
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <LockIcon />
        </span>
        <div>
          <h2 className="text-lg font-bold text-slate-900">Change password</h2>
          <p className="text-sm text-slate-500">You'll stay signed in on this device after the change.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <ServerErrors errors={serverErrors} />
        {success && (
          <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700" role="status">
            Your password has been updated.
          </p>
        )}
        <FormField label="Current password" htmlFor="password" error={errors.password}>
          <PasswordInput {...field('password')} autoComplete="current-password" />
        </FormField>
        <FormField label="New password" htmlFor="newPassword" error={errors.newPassword} hint={PASSWORD_HINT}>
          <PasswordInput {...field('newPassword')} autoComplete="new-password" />
        </FormField>
        <FormField label="Confirm new password" htmlFor="confirmPassword" error={errors.confirmPassword}>
          <PasswordInput {...field('confirmPassword')} autoComplete="new-password" />
        </FormField>
        <button type="submit" className="btn-primary w-full sm:w-auto" disabled={submitting}>
          {submitting && <Spinner className="h-4 w-4" />}
          {submitting ? 'Updating…' : 'Update password'}
        </button>
      </form>
    </section>
  );
}
