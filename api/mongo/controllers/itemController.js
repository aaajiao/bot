const Item = require('../models/item')
// const Project = require('../models/project')
const mongoose = require('mongoose')
const path = require('path')
const fs = require('node:fs/promises')

// Count Item
// let itemCount = async (project_id) => {
//   let count = await Item.count({project: project_id})
// }
// Create new Item
let itemCreatePost = async (req, res, next) => {
  try {
    let item = new Item()
    if (req.file) {
      item.file = {
        name: req.file.filename,
        mimetype: req.file.mimetype
      }
    }
    if (req.body.link) {
      item.link = req.body.link
    }
    item.TUID = req.body.TUID
    item.type = req.body.type
    item.startTime = req.body.startTime
    item.endTime = req.body.endTime
    item.x = req.body.x
    item.y = req.body.y
    item.width = req.body.width
    item.height = req.body.height
    item.zIndex = req.body.zIndex
    item.project = new mongoose.Types.ObjectId(req.body.project_id)
    let result = await item.save()
    res.json({ success: true, message: `item: ${item._id} has been created`, data: result })
  } catch (err) {
    next(err)
  }
}

let itemDeletePost = async (req, res, next) => {
  try {
    let item = await Item.deleteOne({ _id: req.params.id })
    console.dir(item)
    let mes = `item: ${req.params.id} has been removed!`
    res.send({ success: true, message: mes })
  } catch (err) {
    next(err)
  }
}

let itemUpdatePost = async (req, res, next) => {
  try {
    let mes = ''
    let updateObj = {}
    let item = await Item.findById(req.params.id)
    if (item._id) {
      if (req.body.fileChanged === 'true') {
        if (item.file.name) {
          // An uploaded name is a single literal file, never a glob pattern.
          const name = item.file.name
          if (path.basename(name) !== name || name === '.' || name === '..') {
            throw new Error('Invalid upload name')
          }
          await fs.rm(path.resolve(__dirname, '../../../static/uploads', name), { force: true })
          mes += `file: ${name} has been removed!`
          updateObj.file = {}
        }
        if (req.file) {
          const file = req.file
          mes += `file: ${file.filename} has been uploaded! `
          updateObj.file = {
            name: file.filename,
            mimetype: file.mimetype
          }
        }
      }
      if (req.body.link) {
        updateObj.link = req.body.link
      }
      updateObj.TUID = req.body.TUID
      updateObj.type = req.body.type
      updateObj.startTime = req.body.startTime
      updateObj.endTime = req.body.endTime
      updateObj.x = req.body.x
      updateObj.y = req.body.y
      updateObj.width = req.body.width
      updateObj.height = req.body.height
      updateObj.zIndex = req.body.zIndex
      updateObj.project = new mongoose.Types.ObjectId(req.body.project_id)
      // console.log(updateObj)
      await item.updateOne({ $set: updateObj })
      mes += `item: ${req.params.id} has been updated!`
      res.send({ success: true, message: mes })
    }
  } catch (err) {
    console.log(err)
    next(err)
  }
}

module.exports = {
  itemCreatePost,
  itemDeletePost,
  itemUpdatePost
}
