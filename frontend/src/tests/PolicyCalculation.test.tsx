import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import PolicyCalculation from '../pages/PolicyCalculation';
import { AuthProvider } from '../hooks/useAuth';
import { illustrationService } from '../services/api';

// Mock the api service
jest.mock('../services/api', () => ({
  illustrationService: {
    calculate: jest.fn(),
  },
}));

describe('PolicyCalculation Component', () => {
  const renderPolicyCalculation = () => {
    render(
      <BrowserRouter>
        <AuthProvider>
          <PolicyCalculation />
        </AuthProvider>
      </BrowserRouter>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders policy calculation form', () => {
    renderPolicyCalculation();
    expect(screen.getByText(/policy calculation/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/date of birth/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/gender/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/sum assured/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/modal premium/i)).toBeInTheDocument();
  });

  it('validates required fields', async () => {
    renderPolicyCalculation();
    const submitButton = screen.getByRole('button', { name: /calculate/i });
    
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/date of birth is required/i)).toBeInTheDocument();
      expect(screen.getByText(/gender is required/i)).toBeInTheDocument();
      expect(screen.getByText(/sum assured is required/i)).toBeInTheDocument();
      expect(screen.getByText(/modal premium is required/i)).toBeInTheDocument();
    });
  });

  it('validates premium amount range', async () => {
    renderPolicyCalculation();
    const premiumInput = screen.getByLabelText(/modal premium/i);
    const submitButton = screen.getByRole('button', { name: /calculate/i });
    
    fireEvent.change(premiumInput, { target: { value: '5000' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/minimum premium is ₹10,000/i)).toBeInTheDocument();
    });

    fireEvent.change(premiumInput, { target: { value: '60000' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/maximum premium is ₹50,000/i)).toBeInTheDocument();
    });
  });

  it('validates policy term and premium payment term', async () => {
    renderPolicyCalculation();
    const ptInput = screen.getByLabelText(/policy term/i);
    const pptInput = screen.getByLabelText(/premium payment term/i);
    const submitButton = screen.getByRole('button', { name: /calculate/i });
    
    fireEvent.change(ptInput, { target: { value: '8' } });
    fireEvent.change(pptInput, { target: { value: '12' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/policy term must be between 10 and 20 years/i)).toBeInTheDocument();
      expect(screen.getByText(/premium payment term must be between 5 and 10 years/i)).toBeInTheDocument();
    });
  });

  it('submits form with valid data', async () => {
    renderPolicyCalculation();
    const validData = {
      dob: '1990-01-01',
      gender: 'M',
      sumAssured: 1200000,
      modalPremium: 30000,
      premiumFrequency: 'YEARLY',
      pt: 15,
      ppt: 10
    };

    // Fill in the form
    fireEvent.change(screen.getByLabelText(/date of birth/i), { target: { value: validData.dob } });
    fireEvent.change(screen.getByLabelText(/gender/i), { target: { value: validData.gender } });
    fireEvent.change(screen.getByLabelText(/sum assured/i), { target: { value: validData.sumAssured } });
    fireEvent.change(screen.getByLabelText(/modal premium/i), { target: { value: validData.modalPremium } });
    fireEvent.change(screen.getByLabelText(/premium frequency/i), { target: { value: validData.premiumFrequency } });
    fireEvent.change(screen.getByLabelText(/policy term/i), { target: { value: validData.pt } });
    fireEvent.change(screen.getByLabelText(/premium payment term/i), { target: { value: validData.ppt } });

    const submitButton = screen.getByRole('button', { name: /calculate/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(illustrationService.calculate).toHaveBeenCalledWith(validData);
    });
  });
});
