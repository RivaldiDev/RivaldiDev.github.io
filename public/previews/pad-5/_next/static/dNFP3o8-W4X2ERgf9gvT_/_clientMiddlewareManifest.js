self.__MIDDLEWARE_MATCHERS = [
  {
    "regexp": "^\\/previews\\/pad-5(?:\\/(_next\\/data\\/[^/]{1,}))?(?:\\/((?!_next\\/static|_next\\/image|m\\/|brand\\/|favicon\\.ico|icon\\.png|apple-icon\\.png).*))(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/((?!_next/static|_next/image|m/|brand/|favicon\\.ico|icon\\.png|apple-icon\\.png).*)"
  }
];self.__MIDDLEWARE_MATCHERS_CB && self.__MIDDLEWARE_MATCHERS_CB()