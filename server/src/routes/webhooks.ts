import crypto from 'crypto';
import { Router, Request, Response } from 'express';
import { Booking } from '../models/Booking.js';

const router = Router();

interface RawBodyRequest extends Request {
  rawBody?: Buffer;
}

router.post('/razorpay', async (req: RawBodyRequest, res: Response) => {
  const signature = req.headers['x-razorpay-signature'] as string | undefined;
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (!signature || !webhookSecret || !req.rawBody) {
    res.status(400).json({ message: 'Missing webhook signature or payload' });
    return;
  }

  const expected = crypto.createHmac('sha256', webhookSecret).update(req.rawBody).digest('hex');
  if (signature !== expected) {
    res.status(401).json({ message: 'Invalid webhook signature' });
    return;
  }

  const event = req.body;
  if (event?.event === 'payment.captured') {
    const paymentEntity = event.payload?.payment?.entity;
    const orderId = paymentEntity?.order_id;
    const paymentId = paymentEntity?.id;

    if (orderId) {
      // 1. Check for standard individual booking
      await Booking.findOneAndUpdate(
        { razorpayOrderId: orderId, status: 'PENDING_PAYMENT' },
        {
          status: 'CONFIRMED',
          razorpayPaymentId: paymentId,
          $unset: { expiresAt: 1 },
        }
      );

      // 2. Check for group split booking share
      const splitBooking = await Booking.findOne({ 'splitShares.razorpayOrderId': orderId });
      if (splitBooking) {
        const share = splitBooking.splitShares.find((s) => s.razorpayOrderId === orderId);
        if (share && share.status !== 'PAID') {
          share.status = 'PAID';
          share.razorpayPaymentId = paymentId;
          share.paidAt = new Date();

          if (splitBooking.splitShares.every((s) => s.status === 'PAID')) {
            splitBooking.status = 'CONFIRMED';
            splitBooking.expiresAt = undefined;
          }
          await splitBooking.save();
        }
      }
    }
  }

  res.json({ received: true });
});

export default router;
