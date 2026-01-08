import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Button, Modal, Form, Table, Badge, Alert } from 'react-bootstrap';
import { invoiceService, Invoice } from '../services/api';

const Invoices: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [createFormData, setCreateFormData] = useState({
    amount: 0,
    description: '',
  });
  const [paymentRequest, setPaymentRequest] = useState('');

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      const response = await invoiceService.getAll();
      setInvoices(response.data);
    } catch (error) {
      console.error('Error fetching invoices:', error);
      setError('Failed to fetch invoices');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await invoiceService.create(createFormData);
      setShowCreateModal(false);
      setCreateFormData({ amount: 0, description: '' });
      setSuccess('Invoice created successfully!');
      fetchInvoices();
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to create invoice');
    }
  };

  const handlePaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await invoiceService.payInvoice(paymentRequest);
      setShowPayModal(false);
      setPaymentRequest('');
      setSuccess('Payment sent successfully!');
      fetchInvoices();
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to send payment');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setSuccess('Copied to clipboard!');
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Lightning Invoices</h1>
        <div>
          <Button 
            variant="outline-primary" 
            className="me-2"
            onClick={() => setShowPayModal(true)}
          >
            Pay Invoice
          </Button>
          <Button variant="primary" onClick={() => setShowCreateModal(true)}>
            Create Invoice
          </Button>
        </div>
      </div>

      {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert variant="success" dismissible onClose={() => setSuccess('')}>{success}</Alert>}

      <Row>
        <Col>
          <Card>
            <Card.Header>Payment Requests</Card.Header>
            <Card.Body>
              {invoices.length === 0 ? (
                <p>No invoices found. Create an invoice to receive Lightning payments.</p>
              ) : (
                <Table responsive>
                  <thead>
                    <tr>
                      <th>Amount</th>
                      <th>Description</th>
                      <th>Payment Request</th>
                      <th>Status</th>
                      <th>Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.map((invoice) => (
                      <tr key={invoice.id}>
                        <td>{invoice.amount} sats</td>
                        <td>{invoice.description || 'No description'}</td>
                        <td>
                          <div className="d-flex align-items-center">
                            <code className="small me-2">
                              {invoice.paymentRequest.substring(0, 30)}...
                            </code>
                            <Button
                              variant="outline-secondary"
                              size="sm"
                              onClick={() => copyToClipboard(invoice.paymentRequest)}
                            >
                              Copy
                            </Button>
                          </div>
                        </td>
                        <td>
                          <Badge bg={invoice.status === 'settled' ? 'success' : 'warning'}>
                            {invoice.status}
                          </Badge>
                        </td>
                        <td>{new Date(invoice.createdAt).toLocaleDateString()}</td>
                        <td>
                          {invoice.status === 'pending' && (
                            <small className="text-muted">Waiting for payment...</small>
                          )}
                          {invoice.status === 'settled' && (
                            <small className="text-success">✓ Paid</small>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Create Invoice Modal */}
      <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Create Lightning Invoice</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleCreateSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Amount (sats)</Form.Label>
              <Form.Control
                type="number"
                value={createFormData.amount}
                onChange={(e) => setCreateFormData({ ...createFormData, amount: parseInt(e.target.value) })}
                min="1"
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                type="text"
                value={createFormData.description}
                onChange={(e) => setCreateFormData({ ...createFormData, description: e.target.value })}
                placeholder="Optional description for the payment"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Create Invoice
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Pay Invoice Modal */}
      <Modal show={showPayModal} onHide={() => setShowPayModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Pay Lightning Invoice</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handlePaySubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Payment Request</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={paymentRequest}
                onChange={(e) => setPaymentRequest(e.target.value)}
                placeholder="Paste the Lightning invoice (lnbc...)"
                required
              />
              <Form.Text className="text-muted">
                Paste a Lightning Network payment request to send a payment
              </Form.Text>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowPayModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Send Payment
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default Invoices;