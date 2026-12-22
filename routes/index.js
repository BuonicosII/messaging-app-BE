import { Router } from "express";
import { PrismaClient } from "../generated/prisma/client.ts";
import {
  get_user,
  login_post,
  sign_up_post,
  update_avatar,
  update_password,
  update_username,
} from "../controllers/userController.js";
import {
  create_conversation_one_to_one_post,
  create_conversation_one_to_many_post,
  get_conversation_with_messages,
  get_user_conversations,
} from "../controllers/conversationController.js";
import {
  create_message_post,
  delete_message,
  update_message_put,
} from "../controllers/messageController.js";
import {
  accept_friendship_req,
  get_friendship,
  get_incoming_pending_friendship,
  send_friendship_req,
} from "../controllers/friendshipController.js";
const prisma = new PrismaClient();

const router = Router();

//user routes
router.get("/users/user", get_user);
router.post("/users/signup", sign_up_post);
router.post("/users/login", login_post);
router.put("/users/username", update_username);
router.post("/users/avatar", update_avatar);
router.put("/users/password", update_password);

//conversation routes
router.post(
  "/conversations/create_conversation_one_to_one_post",
  create_conversation_one_to_one_post,
);
router.post(
  "/conversations/create_conversation_one_to_many_post",
  create_conversation_one_to_many_post,
);
router.get("/conversations/get_user_conversations", get_user_conversations);
router.get(
  "/conversations/get_conversation/:conversation_id",
  get_conversation_with_messages,
);

//messages routes
router.post("/messages/create", create_message_post);
router.put("/messages/update", update_message_put);
router.delete("/messages/delete", delete_message);

//friendship routes
router.post("/friendships/send_request", send_friendship_req);
router.put("/friendships/accept_request", accept_friendship_req);
router.get(
  "/friendships/get_pending_friendships",
  get_incoming_pending_friendship,
);
router.get("/friendships/get_friendships", get_friendship);

export default router;
