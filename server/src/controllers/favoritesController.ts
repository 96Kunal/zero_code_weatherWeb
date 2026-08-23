import { Response } from 'express';
import prisma from '../prisma';
import { AuthRequest } from '../middleware/authMiddleware';

export const getFavorites = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const favorites = await prisma.favoriteLocation.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      success: true,
      favorites,
    });
  } catch (error: any) {
    console.error('Get favorites error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch favorite locations.' });
  }
};

export const addFavorite = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { cityName, country, state, latitude, longitude } = req.body;

    if (!cityName || latitude === undefined || longitude === undefined) {
      res.status(400).json({ success: false, message: 'cityName, latitude, and longitude are required.' });
      return;
    }

    const lat = parseFloat(latitude);
    const lon = parseFloat(longitude);

    // Check if already exists
    const existing = await prisma.favoriteLocation.findFirst({
      where: {
        userId: req.user.id,
        cityName,
        latitude: lat,
        longitude: lon,
      },
    });

    if (existing) {
      res.status(200).json({
        success: true,
        message: 'Location is already in favorites.',
        favorite: existing,
      });
      return;
    }

    const favorite = await prisma.favoriteLocation.create({
      data: {
        userId: req.user.id,
        cityName,
        country: country || null,
        state: state || null,
        latitude: lat,
        longitude: lon,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Location added to favorites.',
      favorite,
    });
  } catch (error: any) {
    console.error('Add favorite error:', error);
    res.status(500).json({ success: false, message: 'Failed to add favorite location.' });
  }
};

export const removeFavorite = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    const favorite = await prisma.favoriteLocation.findUnique({
      where: { id },
    });

    if (!favorite || favorite.userId !== req.user.id) {
      res.status(404).json({ success: false, message: 'Favorite not found or not owned by user.' });
      return;
    }

    await prisma.favoriteLocation.delete({
      where: { id },
    });

    res.json({
      success: true,
      message: 'Favorite removed successfully.',
    });
  } catch (error: any) {
    console.error('Remove favorite error:', error);
    res.status(500).json({ success: false, message: 'Failed to remove favorite.' });
  }
};
