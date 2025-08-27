import * as React from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import type { PolicyCalculationForm } from '../types';
import { illustrationService } from '../services/api';

export default function PolicyCalculation() {
  const { 
    register, 
    handleSubmit, 
    formState: { errors }, 
    setError 
  } = useForm<PolicyCalculationForm>({
    mode: 'onBlur',
    defaultValues: {
      dob: '',
      gender: 'M',
      sumAssured: 0,
      modalPremium: 0,
      pt: 0,
      ppt: 0,
      premiumFrequency: 'YEARLY'
    }
  });
  
  const navigate = useNavigate();
  const [apiError, setApiError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const onSubmit: SubmitHandler<PolicyCalculationForm> = async (data) => {
    try {
      setIsSubmitting(true);
      setApiError(null);
      
      const result = await illustrationService.calculate({
        ...data,
        sumAssured: Number(data.sumAssured),
        modalPremium: Number(data.modalPremium),
        pt: Number(data.pt),
        ppt: Number(data.ppt)
      });
      
      navigate(`/illustration/${result.id}`);
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to calculate policy. Please try again.';
      setApiError(message);
      
      // Set field-specific errors if they exist in the response
      if (error.response?.data?.errors) {
        Object.entries(error.response.data.errors).forEach(([field, message]) => {
          setError(field as keyof PolicyCalculationForm, {
            type: 'manual',
            message: message as string
          });
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-lg">
        <h2 className="text-center text-3xl font-extrabold text-gray-900 mb-8">Policy Calculation</h2>
        
        {apiError && (
          <div className="bg-red-50 border border-red-400 text-red-700 px-4 py-3 rounded mb-6" role="alert">
            <p>{apiError}</p>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Date of Birth */}
            <div>
              <label htmlFor="dob" className="block text-sm font-medium text-gray-700">
                Date of Birth
              </label>
              <input
                type="date"
                id="dob"
                {...register("dob", { 
                  required: "Date of birth is required",
                  validate: value => {
                    const date = new Date(value);
                    const age = new Date().getFullYear() - date.getFullYear();
                    return age >= 18 || "Must be at least 18 years old";
                  }
                })}
                className={`mt-1 block w-full border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
                  errors.dob ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.dob && <p className="mt-1 text-sm text-red-600">{errors.dob.message}</p>}
            </div>

            {/* Gender */}
            <div>
              <label htmlFor="gender" className="block text-sm font-medium text-gray-700">
                Gender
              </label>
              <select
                id="gender"
                {...register("gender", { required: "Gender is required" })}
                className={`mt-1 block w-full border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
                  errors.gender ? 'border-red-300' : 'border-gray-300'
                }`}
              >
                <option value="M">Male</option>
                <option value="F">Female</option>
              </select>
              {errors.gender && <p className="mt-1 text-sm text-red-600">{errors.gender.message}</p>}
            </div>

            {/* Sum Assured */}
            <div>
              <label htmlFor="sumAssured" className="block text-sm font-medium text-gray-700">
                Sum Assured
              </label>
              <input
                type="number"
                id="sumAssured"
                {...register("sumAssured", {
                  required: "Sum assured is required",
                  min: { value: 100000, message: "Minimum sum assured is 100,000" },
                  max: { value: 10000000, message: "Maximum sum assured is 10,000,000" }
                })}
                className={`mt-1 block w-full border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
                  errors.sumAssured ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.sumAssured && <p className="mt-1 text-sm text-red-600">{errors.sumAssured.message}</p>}
            </div>

            {/* Modal Premium */}
            <div>
              <label htmlFor="modalPremium" className="block text-sm font-medium text-gray-700">
                Modal Premium
              </label>
              <input
                type="number"
                id="modalPremium"
                {...register("modalPremium", {
                  required: "Modal premium is required",
                  min: { value: 1000, message: "Minimum premium is 1,000" }
                })}
                className={`mt-1 block w-full border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
                  errors.modalPremium ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.modalPremium && <p className="mt-1 text-sm text-red-600">{errors.modalPremium.message}</p>}
            </div>

            {/* Premium Frequency */}
            <div>
              <label htmlFor="premiumFrequency" className="block text-sm font-medium text-gray-700">
                Premium Frequency
              </label>
              <select
                id="premiumFrequency"
                {...register("premiumFrequency", { required: "Premium frequency is required" })}
                className={`mt-1 block w-full border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
                  errors.premiumFrequency ? 'border-red-300' : 'border-gray-300'
                }`}
              >
                <option value="YEARLY">Yearly</option>
                <option value="HALF_YEARLY">Half Yearly</option>
                <option value="MONTHLY">Monthly</option>
              </select>
              {errors.premiumFrequency && <p className="mt-1 text-sm text-red-600">{errors.premiumFrequency.message}</p>}
            </div>

            {/* Policy Term */}
            <div>
              <label htmlFor="pt" className="block text-sm font-medium text-gray-700">
                Policy Term (years)
              </label>
              <input
                type="number"
                id="pt"
                {...register("pt", {
                  required: "Policy term is required",
                  min: { value: 5, message: "Minimum policy term is 5 years" },
                  max: { value: 30, message: "Maximum policy term is 30 years" }
                })}
                className={`mt-1 block w-full border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
                  errors.pt ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.pt && <p className="mt-1 text-sm text-red-600">{errors.pt.message}</p>}
            </div>

            {/* Premium Payment Term */}
            <div>
              <label htmlFor="ppt" className="block text-sm font-medium text-gray-700">
                Premium Payment Term (years)
              </label>
              <input
                type="number"
                id="ppt"
                {...register("ppt", {
                  required: "Premium payment term is required",
                  min: { value: 5, message: "Minimum premium payment term is 5 years" },
                  validate: (value, formValues) => 
                    Number(value) <= Number(formValues.pt) || "Premium payment term cannot exceed policy term"
                })}
                className={`mt-1 block w-full border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm ${
                  errors.ppt ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.ppt && <p className="mt-1 text-sm text-red-600">{errors.ppt.message}</p>}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className={`inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${
                isSubmitting ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {isSubmitting ? 'Calculating...' : 'Calculate Policy'}
            </button>
          </div>
        </form>
        {/* <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Date of Birth</label>
              <input
                {...register('dob', { required: 'Date of birth is required' })}
                type="date"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              />
              {errors.dob && <p className="text-red-500 text-xs mt-1">{errors.dob.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Gender</label>
              <select
                {...register('gender', { required: 'Gender is required' })}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              >
                <option value="">Select Gender</option>
                <option value="M">Male</option>
                <option value="F">Female</option>
              </select>
              {errors.gender && <p className="text-red-500 text-xs mt-1">{errors.gender.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Sum Assured</label>
              <input
                {...register('sumAssured', { 
                  required: 'Sum assured is required',
                  min: {
                    value: 100000,
                    message: 'Minimum sum assured is ₹1,00,000'
                  }
                })}
                type="number"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                placeholder="Enter sum assured"
              />
              {errors.sumAssured && <p className="text-red-500 text-xs mt-1">{errors.sumAssured.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Modal Premium</label>
              <input
                {...register('modalPremium', { 
                  required: 'Modal premium is required',
                  min: {
                    value: 10000,
                    message: 'Minimum premium is ₹10,000'
                  },
                  max: {
                    value: 50000,
                    message: 'Maximum premium is ₹50,000'
                  }
                })}
                type="number"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                placeholder="Enter modal premium"
              />
              {errors.modalPremium && <p className="text-red-500 text-xs mt-1">{errors.modalPremium.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Premium Frequency</label>
              <select
                {...register('premiumFrequency', { required: 'Premium frequency is required' })}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              >
                <option value="">Select Frequency</option>
                <option value="YEARLY">Yearly</option>
                <option value="HALF-YEARLY">Half-Yearly</option>
                <option value="MONTHLY">Monthly</option>
              </select>
              {errors.premiumFrequency && <p className="text-red-500 text-xs mt-1">{errors.premiumFrequency.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Policy Term (PT)</label>
              <input
                {...register('pt', { 
                  required: 'Policy term is required',
                  min: {
                    value: 10,
                    message: 'Minimum policy term is 10 years'
                  },
                  max: {
                    value: 20,
                    message: 'Maximum policy term is 20 years'
                  }
                })}
                type="number"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                placeholder="Enter policy term"
              />
              {errors.pt && <p className="text-red-500 text-xs mt-1">{errors.pt.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Premium Payment Term (PPT)</label>
              <input
                {...register('ppt', { 
                  required: 'Premium payment term is required',
                  min: {
                    value: 5,
                    message: 'Minimum PPT is 5 years'
                  },
                  max: {
                    value: 10,
                    message: 'Maximum PPT is 10 years'
                  }
                })}
                type="number"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                placeholder="Enter PPT"
              />
              {errors.ppt && <p className="text-red-500 text-xs mt-1">{errors.ppt.message}</p>}
            </div>
          </div>

          <div>
            <button
              type="submit"
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Calculate
            </button>
          </div>
        </form> */}
      </div>
    </div>
  );
}
