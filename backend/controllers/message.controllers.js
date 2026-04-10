import * as messageService from "../services/messageService.js"

/**
 * Controller for messaging HTTP routes.
 * Stems lean by delegating business logic to messageService.
 */
export const sendMessage = async (req, res, next) => {
    try {
        const newMessage = await messageService.sendNewMessage(
            req.userId, 
            req.params.receiverId, 
            req.body, 
            req.file
        )
        res.status(200).json(newMessage)
    } catch (error) {
        next(error)
    }
}

export const getAllMessages = async (req, res, next) => {
    try {
        const { page, limit } = req.query
        const messages = await messageService.fetchAllMessages(
            req.userId, 
            req.params.receiverId, 
            parseInt(page) || 1, 
            parseInt(limit) || 20
        )
        res.status(200).json(messages)
    } catch (error) {
        next(error)
    }
}

export const getPrevUserChats = async (req, res, next) => {
    try {
        const previousUsers = await messageService.fetchPrevUserChats(req.userId)
        res.status(200).json(previousUsers)
    } catch (error) {
        next(error)
    }
}