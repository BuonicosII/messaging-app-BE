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
    .escape()
    .custom((value, { req }) => {
      return value !== req.user.id;
    })
    .withMessage("User 1 must be different from User 2"),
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
          res.status(200).json("Friendship request sent");
        }
      } catch (err) {
        return next(err);
      }
    }
  }),
];

export const accept_friendship_req = [
  passport.authenticate("jwt", { session: false }),
  body("friendship_id")
    .notEmpty()
    .withMessage("friendship_id required")
    .isString()
    .withMessage("friendship_id must be a string")
    .trim()
    .escape(),
  asyncHandler(async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(200).json(errors.array());
    } else {
      try {
        const friendship = await prisma.friendship.findUnique({
          where: {
            id: req.body.friendship_id,
          },
        });

        if (!friendship) {
          throw new Error("Friendship does not exist");
        } else if (friendship.status === "active") {
          throw new Error("Request already accepted");
        } else {
          const updatedFriendship = await prisma.friendship.update({
            where: {
              id: req.body.friendship_id,
            },
            data: {
              status: "active",
            },
          });
          res.status(200).json("Friendship accepted");
        }
      } catch (err) {
        return next(err);
      }
    }
  }),
];

export const get_incoming_pending_friendship = [
  passport.authenticate("jwt", { session: false }),
  asyncHandler(async (req, res, next) => {
    try {
      const pendingIncomingFriendships = await prisma.friendship.findMany({
        where: {
          status: "pending",
          user2Id: req.user.id,
        },
        include: {
          user1: {
            omit: {
              password: true,
            },
          },
        },
      });
      res.status(200).json(pendingIncomingFriendships);
    } catch (err) {
      return next(err);
    }
  }),
];

export const get_friendship = [
  passport.authenticate("jwt", { session: false }),
  asyncHandler(async (req, res, next) => {
    try {
      const friendships = await prisma.friendship.findMany({
        where: {
          OR: [
            { status: "active", user2Id: req.user.id },
            { user1Id: req.user.id },
          ],
        },
        include: {
          user1: {
            omit: {
              password: true,
            },
          },
          user2: {
            omit: {
              password: true,
            },
          },
        },
      });
      res.status(200).json(friendships);
    } catch (err) {
      return next(err);
    }
  }),
];
