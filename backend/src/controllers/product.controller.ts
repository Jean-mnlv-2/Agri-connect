import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { ProductService } from '../services/product.service';
import {
  createProductSchema,
  updateProductSchema,
  productFiltersSchema,
} from '../validators/product.validator';
import { idParamSchema } from '../validators/common.validator';
import sharp from 'sharp';
import path from 'path';
import fs from 'fs';

const productService = new ProductService();

export class ProductController {
  async getAll(req: AuthRequest, res: Response) {
    try {
      const filters = productFiltersSchema.parse(req.query);
      const result = await productService.findAll(filters);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async getById(req: AuthRequest, res: Response) {
    try {
      const { id } = idParamSchema.parse(req.params);
      const product = await productService.findById(id);

      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      res.json(product);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async create(req: AuthRequest, res: Response) {
    try {
      const data = createProductSchema.parse(req.body);

      let images: string[] = [];
      if (req.files && Array.isArray(req.files)) {
        images = await this.processImages(req.files as Express.Multer.File[]);
      }

      const product = await productService.create({
        ...data,
        images,
        seller: {
          connect: { id: req.user!.id },
        },
      });

      res.status(201).json(product);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async update(req: AuthRequest, res: Response) {
    try {
      const { id } = idParamSchema.parse(req.params);
      const product = await productService.findById(id);

      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      if (req.user?.role !== 'ADMIN' && product.sellerId !== req.user?.id) {
        return res.status(403).json({ error: 'Forbidden' });
      }

      const data = updateProductSchema.parse(req.body);

      let images: string[] | undefined;
      if (req.files && Array.isArray(req.files)) {
        images = await this.processImages(req.files as Express.Multer.File[]);
      }

      const updated = await productService.update(id, {
        ...data,
        ...(images && { images }),
      });

      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async delete(req: AuthRequest, res: Response) {
    try {
      const { id } = idParamSchema.parse(req.params);
      const product = await productService.findById(id);

      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      if (req.user?.role !== 'ADMIN' && product.sellerId !== req.user?.id) {
        return res.status(403).json({ error: 'Forbidden' });
      }

      await productService.delete(id);
      res.json({ message: 'Product deleted successfully' });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async getCategories(req: AuthRequest, res: Response) {
    try {
      const categories = await productService.getCategories();
      res.json({ categories });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async getNearby(req: AuthRequest, res: Response) {
    try {
      const { country, region } = req.query;

      if (!country) {
        return res.status(400).json({ error: 'Country is required' });
      }

      const products = await productService.findNearby(
        country as string,
        region as string | undefined
      );

      res.json({ data: products });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  private async processImages(files: Express.Multer.File[]): Promise<string[]> {
    const processedImages: string[] = [];

    for (const file of files) {
      const filename = `optimized-${file.filename}`;
      const outputPath = path.join(path.dirname(file.path), filename);

      await sharp(file.path)
        .resize(800, 800, {
          fit: 'inside',
          withoutEnlargement: true,
        })
        .jpeg({ quality: 85 })
        .toFile(outputPath);

      fs.unlinkSync(file.path);

      processedImages.push(`/uploads/products/${filename}`);
    }

    return processedImages;
  }
}
