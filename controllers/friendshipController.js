import { body, validationResult } from "express-validator";
import asyncHandler from "express-async-handler";
import passport from "../passport.config.js";
import { PrismaClient } from "../generated/prisma/client.ts";
const prisma = new PrismaClient();

export const send_friendship_req = [
  passport.authenticate("jwt", { session: false }),
  body("user2_id")
    .notEmpty()
    .withMessage("user2_id required")
    .isString()
    .withMessage("user2_id must be a string")
    .trim()
    .escape(),
  asyncHandler(async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(200).json(errors.array());
    } else {
      try {
        //check if there's a friendship coming from the other user
        const reverseFriendship = await prisma.friendship.findUnique({
          where: {
            user1Id_user2Id: {
              user1Id: req.body.user2_id,
              user2Id: req.user.id,
            },
          },
        });

        if (reverseFriendship && reverseFriendship.status === "pending") {
          throw new Error("Friendship request pending from other user");
        } else if (reverseFriendship && reverseFriendship.status === "active") {
          throw new Error("Friendship already exists");
        } else {
          const friendship_request = await prisma.friendship.create({
            data: {
              user1: {
                connect: {
                  id: req.user.id,
                },
              },
              user2: {
                connect: {
                  id: req.body.user2_id,
                },
              },
              status: "pending",
            },
          });
        }

        res.status(200).json(friendship_request);
      } catch (err) {
        return next(err);
      }
    }
  }),
];
