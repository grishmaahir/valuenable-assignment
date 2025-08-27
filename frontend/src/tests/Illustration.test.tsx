import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Illustration from '../pages/Illustration';
import { AuthProvider } from '../hooks/useAuth';
import { illustrationService } from '../services/api';

// Mock react-router-dom hooks
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useParams: () => ({ id: '123' }),
}));

// Mock the api service
jest.mock('../services/api', () => ({
  illustrationService: {
    getById: jest.fn(),
  },
}));

describe('Illustration Component', () => {
  const mockIllustrationData = {
    id: 123,
    cashflows: [-30000, -30000, -30000, -30000, -30000, 0, 0, 0, 0, 0, 1500000],
    irr: 0.085,
    accumulatedBonus: 300000,
    maturityBenefit: 1500000,
  };

  const renderIllustration = () => {
    render(
      <BrowserRouter>
        <AuthProvider>
          <Illustration />
        </AuthProvider>
      </BrowserRouter>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows loading state initially', () => {
    renderIllustration();
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('displays illustration data when loaded', async () => {
    (illustrationService.getById as jest.Mock).mockResolvedValueOnce(mockIllustrationData);
    
    renderIllustration();

    await waitFor(() => {
      expect(screen.getByText(/policy illustration/i)).toBeInTheDocument();
      expect(screen.getByText('₹1,500,000')).toBeInTheDocument(); // Maturity Benefit
      expect(screen.getByText('₹300,000')).toBeInTheDocument(); // Accumulated Bonus
      expect(screen.getByText('8.50%')).toBeInTheDocument(); // IRR
    });
  });

  it('displays error message when API call fails', async () => {
    (illustrationService.getById as jest.Mock).mockRejectedValueOnce(new Error('Failed to fetch'));
    
    renderIllustration();

    await waitFor(() => {
      expect(screen.getByText(/failed to fetch illustration data/i)).toBeInTheDocument();
    });
  });

  it('renders cashflow table correctly', async () => {
    (illustrationService.getById as jest.Mock).mockResolvedValueOnce(mockIllustrationData);
    
    renderIllustration();

    await waitFor(() => {
      expect(screen.getByRole('table')).toBeInTheDocument();
      expect(screen.getAllByRole('row').length).toBe(mockIllustrationData.cashflows.length + 1); // +1 for header row
    });
  });
});
