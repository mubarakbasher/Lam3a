import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../providers/providers.dart';
import '../../theme/app_theme.dart';

class PaymentScreen extends ConsumerStatefulWidget {
  final String bookingId;
  final double amount;

  const PaymentScreen({
    super.key,
    required this.bookingId,
    required this.amount,
  });

  @override
  ConsumerState<PaymentScreen> createState() => _PaymentScreenState();
}

class _PaymentScreenState extends ConsumerState<PaymentScreen> {
  String _selectedMethod = 'card';
  bool _processing = false;

  final _methods = [
    {'id': 'card', 'label': 'Credit/Debit Card', 'icon': Icons.credit_card},
    {'id': 'vodafone_cash', 'label': 'Vodafone Cash', 'icon': Icons.phone_android},
    {'id': 'fawry', 'label': 'Fawry', 'icon': Icons.store},
    {'id': 'cash', 'label': 'Cash on Site', 'icon': Icons.payments},
  ];

  Future<void> _pay() async {
    setState(() => _processing = true);
    try {
      await ref.read(paymentsApiProvider).initiatePayment(
            bookingId: widget.bookingId,
            method: _selectedMethod,
            amount: widget.amount,
          );
      if (mounted) {
        context.go('/payment-success/${widget.bookingId}');
      }
    } catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Payment failed. Please try again.')),
        );
      }
    } finally {
      if (mounted) setState(() => _processing = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Payment')),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Card(
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: Column(
                  children: [
                    const Text('Amount Due'),
                    const SizedBox(height: 8),
                    Text(
                      'EGP ${widget.amount.toStringAsFixed(0)}',
                      style: const TextStyle(
                        fontSize: 32,
                        fontWeight: FontWeight.bold,
                        color: AppTheme.primaryBlue,
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 24),
            Text(
              'Select Payment Method',
              style: Theme.of(context).textTheme.titleMedium,
            ),
            const SizedBox(height: 12),
            ...(_methods).map((m) {
              final id = m['id'] as String;
              final selected = _selectedMethod == id;
              return Card(
                margin: const EdgeInsets.only(bottom: 8),
                color: selected ? AppTheme.primaryBlue.withValues(alpha: 0.08) : null,
                child: RadioListTile<String>(
                  value: id,
                  groupValue: _selectedMethod,
                  onChanged: (v) => setState(() => _selectedMethod = v!),
                  title: Text(m['label'] as String),
                  secondary: Icon(m['icon'] as IconData),
                ),
              );
            }),
            if (_selectedMethod == 'cash') ...[
              const SizedBox(height: 12),
              Card(
                color: AppTheme.warningOrange.withValues(alpha: 0.1),
                child: const Padding(
                  padding: EdgeInsets.all(16),
                  child: Row(
                    children: [
                      Icon(Icons.info_outline, color: AppTheme.warningOrange),
                      SizedBox(width: 12),
                      Expanded(
                        child: Text(
                          'Pay cash at the car wash. Staff will confirm receipt.',
                          style: TextStyle(fontSize: 13),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ],
            const Spacer(),
            ElevatedButton(
              onPressed: _processing ? null : _pay,
              child: _processing
                  ? const SizedBox(
                      height: 20,
                      width: 20,
                      child: CircularProgressIndicator(
                          strokeWidth: 2, color: Colors.white),
                    )
                  : Text(_selectedMethod == 'cash'
                      ? 'Confirm Cash Payment'
                      : 'Pay Now'),
            ),
          ],
        ),
      ),
    );
  }
}
