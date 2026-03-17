var express = require('express');
var router = express.Router();
let inventoryModel = require('../schemas/inventories');

router.get('/', async function (req, res, next) {
  let result = await inventoryModel.find({}).populate({
    path: 'product'
  });
  res.send(result);
});

router.get('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await inventoryModel.findById(id).populate({
      path: 'product'
    });
    if (result) {
      res.send(result);
    } else {
      res.status(404).send({ message: "ID NOT FOUND" });
    }
  } catch (error) {
    res.status(404).send({ message: error.message });
  }
});

router.post('/add_stock', async function (req, res, next) {
  try {
    let product = req.body.product;
    let quantity = Number(req.body.quantity);
    if (!product || !Number.isFinite(quantity) || quantity <= 0) {
      return res.status(400).send({ message: "product va quantity khong hop le" });
    }
    let updatedItem = await inventoryModel.findOneAndUpdate(
      { product: product },
      { $inc: { stock: quantity } },
      { new: true }
    );
    if (!updatedItem) {
      return res.status(404).send({ message: "PRODUCT NOT FOUND IN INVENTORY" });
    }
    res.send(updatedItem);
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

router.post('/remove_stock', async function (req, res, next) {
  try {
    let product = req.body.product;
    let quantity = Number(req.body.quantity);
    if (!product || !Number.isFinite(quantity) || quantity <= 0) {
      return res.status(400).send({ message: "product va quantity khong hop le" });
    }
    let updatedItem = await inventoryModel.findOneAndUpdate(
      { product: product, stock: { $gte: quantity } },
      { $inc: { stock: -quantity } },
      { new: true }
    );
    if (!updatedItem) {
      let exists = await inventoryModel.findOne({ product: product });
      if (!exists) {
        return res.status(404).send({ message: "PRODUCT NOT FOUND IN INVENTORY" });
      }
      return res.status(400).send({ message: "SO LUONG STOCK KHONG DU" });
    }
    res.send(updatedItem);
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

router.post('/reservation', async function (req, res, next) {
  try {
    let product = req.body.product;
    let quantity = Number(req.body.quantity);
    if (!product || !Number.isFinite(quantity) || quantity <= 0) {
      return res.status(400).send({ message: "product va quantity khong hop le" });
    }
    let updatedItem = await inventoryModel.findOneAndUpdate(
      { product: product, stock: { $gte: quantity } },
      { $inc: { stock: -quantity, reserved: quantity } },
      { new: true }
    );
    if (!updatedItem) {
      let exists = await inventoryModel.findOne({ product: product });
      if (!exists) {
        return res.status(404).send({ message: "PRODUCT NOT FOUND IN INVENTORY" });
      }
      return res.status(400).send({ message: "SO LUONG STOCK KHONG DU" });
    }
    res.send(updatedItem);
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

router.post('/sold', async function (req, res, next) {
  try {
    let product = req.body.product;
    let quantity = Number(req.body.quantity);
    if (!product || !Number.isFinite(quantity) || quantity <= 0) {
      return res.status(400).send({ message: "product va quantity khong hop le" });
    }
    let updatedItem = await inventoryModel.findOneAndUpdate(
      { product: product, reserved: { $gte: quantity } },
      { $inc: { reserved: -quantity, soldCount: quantity } },
      { new: true }
    );
    if (!updatedItem) {
      let exists = await inventoryModel.findOne({ product: product });
      if (!exists) {
        return res.status(404).send({ message: "PRODUCT NOT FOUND IN INVENTORY" });
      }
      return res.status(400).send({ message: "SO LUONG RESERVED KHONG DU" });
    }
    res.send(updatedItem);
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

module.exports = router;
