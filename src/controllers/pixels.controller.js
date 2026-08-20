import * as pixelsModel from "../models/pixels.model.js";

export async function getPixels(req, res) {
  try {
    const { q, source, from, to, page, limit } = req.query;

    const pixels = await pixelsModel.getPixels({
      q,
      source,
      from,
      to,
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 10,
    });

    res.json({
      success: true,
      data: pixels,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

export async function getPixelStats(req, res) {
  try {
    const { group_by } = req.query;

    const stats = await pixelsModel.getPixelStats({
      group_by,
    });

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}
export async function bulkInsertPixels(req, res) {
  try {
    const records = req.body;

    if (!Array.isArray(records)) {
      return res.status(400).json({
        success: false,
        error: "Request body must be an array",
      });
    }

    if (records.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Request body cannot be empty",
      });
    }

    const result = await pixelsModel.bulkInsertPixels(records);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}
