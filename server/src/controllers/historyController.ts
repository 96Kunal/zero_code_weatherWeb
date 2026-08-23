import { Response } from 'express';
import prisma from '../prisma';
import { AuthRequest } from '../middleware/authMiddleware';

export const getHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.json({ success: true, history: [] });
      return;
    }

    const history = await prisma.searchHistory.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    res.json({
      success: true,
      history,
    });
  } catch (error: any) {
    console.error('Get history error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch search history.' });
  }
};

export const addHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { searchQuery, cityName, country, latitude, longitude } = req.body;

    if (!searchQuery && !cityName) {
      res.status(400).json({ success: false, message: 'Search query or city name is required.' });
      return;
    }

    // Only record in DB if user is logged in
    if (req.user) {
      const historyItem = await prisma.searchHistory.create({
        data: {
          userId: req.user.id,
          searchQuery: searchQuery || cityName,
          cityName: cityName || searchQuery,
          country: country || null,
          latitude: latitude ? parseFloat(latitude) : null,
          longitude: longitude ? parseFloat(longitude) : null,
        },
      });

      res.status(201).json({
        success: true,
        history: historyItem,
      });
      return;
    }

    res.json({ success: true, message: 'Search recorded locally.' });
  } catch (error: any) {
    console.error('Add history error:', error);
    res.status(500).json({ success: false, message: 'Failed to save search history.' });
  }
};

export const clearHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.json({ success: true, message: 'History cleared.' });
      return;
    }

    await prisma.searchHistory.deleteMany({
      where: { userId: req.user.id },
    });

    res.json({
      success: true,
      message: 'Search history cleared successfully.',
    });
  } catch (error: any) {
    console.error('Clear history error:', error);
    res.status(500).json({ success: false, message: 'Failed to clear search history.' });
  }
};
